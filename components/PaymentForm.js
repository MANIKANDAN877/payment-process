"use client";

import { useState } from "react";

export default function PaymentForm() {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (loading) return; // Prevent double click
    if (!amount || amount <= 0) return;

    setLoading(true);

    const isConnected = await loadRazorpayScript();
    if (!isConnected) {
      alert("Failed to load Razorpay SDK. Check your connection.");
      setLoading(false);
      return;
    }

    try {
      // 1. Create order on the backend
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create order");
      }

      // 2. Open Razorpay Checkout setup options
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, 
        amount: Math.round(amount * 100),
        currency: "INR",
        name: "Premium Checkout",
        description: "Custom Amount Payment",
        order_id: data.orderId,
        config: {
          display: {
            blocks: {
              upi: {
                name: "Google Pay & UPI",
                instruments: [
                  {
                    method: "upi",
                  },
                ],
              },
              other: {
                name: "Other Payment Methods",
                instruments: [
                  { method: "card" },
                  { method: "netbanking" },
                  { method: "wallet" },
                ],
              },
            },
            sequence: ["block.upi", "block.other"],
            preferences: {
              show_default_blocks: false,
            },
          },
        },
        handler: async function (response) {
          try {
            // 3. Verify Payment on Backend
            const verifyRes = await fetch("/api/verify-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              alert("✅ Payment Verified Successfully!");
            } else {
              alert("❌ Payment Verification Failed: " + verifyData.error);
            }
          } catch (err) {
            console.error(err);
            alert("Verification Failed");
          }
        },
        theme: {
          color: "#4f46e5", 
        },
      };

      const razorpay = new window.Razorpay(options);
      
      razorpay.on('payment.failed', function (response){
        alert("Payment Failed: " + response.error.description);
      });

      razorpay.open();
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      // Note: This fires after opening the modal, allowing new requests later
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePayment} className="payment-form">
      <div className="input-group">
        <div className="currency-symbol">₹</div>
        <input
          type="number"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          className="amount-input"
          id="payment-amount"
        />
      </div>
      <p className="helper-text">Enter the amount you wish to pay securely.</p>
      
      <button 
        type="submit" 
        className={`pay-button ${loading ? "loading" : ""}`}
        disabled={loading || !amount || amount <= 0}
        id="pay-button"
      >
        {loading ? <span className="spinner"></span> : "Pay Securely"}
      </button>
    </form>
  );
}
