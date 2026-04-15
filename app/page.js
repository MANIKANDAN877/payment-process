import PaymentForm from "@/components/PaymentForm";

export const metadata = {
  title: "Secure Checkout | Premium Payments",
  description: "Enter your custom amount and checkout securely with Razorpay",
};

export default function Home() {
  return (
    <main className="main-container">
      {/* Background animated elements */}
      <div className="bg-shape shape1"></div>
      <div className="bg-shape shape2"></div>
      
      <div className="glass-card">
        <div className="card-header">
          <div className="logo-placeholder">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="logo-icon"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
          </div>
          <h1>Secure Checkout</h1>
          <p>Please enter the amount to complete your transaction.</p>
        </div>
        
        <PaymentForm />
        
        <div className="card-footer">
          <p>Powered securely by <strong>Razorpay</strong></p>
        </div>
      </div>
    </main>
  );
}
