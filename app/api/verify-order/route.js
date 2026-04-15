import crypto from "crypto";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing required payment parameters" }, { status: 400 });
    }

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    
    // Verify cryptographic signature based on razorpay's standard approach
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // ✅ Authentication Success!
      // You can add your Database logic here: db.orders.save({ ... })
      return NextResponse.json(
        { message: "Payment verified successfully", verified: true }, 
        { status: 200 }
      );
    } else {
      // ❌ Authenticity mismatch
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }
  } catch (error) {
    console.error("Verification Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
