import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatPrice } from "../../utils/money";

function useCountdown(expiresAt) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = Math.max(0, Date.parse(expiresAt) - now);
  return `${String(Math.floor(left / 60000)).padStart(2, "0")}:${String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}`;
}

function CopyRow({ label, value, display = value }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(String(value)); setCopied(true); window.setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <div className="vietqr-row">
      <dt>{label}</dt>
      <dd><strong>{display}</strong>
        <button type="button" className="vietqr-copy" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>{copied ? "Copied" : "Copy"}</button>
      </dd>
    </div>
  );
}

// Buyers on a phone cannot scan their own screen: let them keep the QR and pick it in the banking app.
// Touch devices get the share sheet ("Save image" on iOS/Android); everyone else downloads a PNG.
async function saveQrImage(dataUrl, fileName) {
  try {
    const touch = window.matchMedia?.("(pointer: coarse)").matches;
    if (touch && navigator.canShare) {
      const blob = new Blob([Uint8Array.from(atob(dataUrl.split(",")[1]), c => c.charCodeAt(0))], { type: "image/png" });
      const file = new File([blob], fileName, { type: "image/png" });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    }
  } catch (error) {
    if (error?.name === "AbortError") return;
  }
  const link = document.createElement("a");
  link.href = dataUrl; link.download = fileName;
  document.body.appendChild(link); link.click(); link.remove();
}

// QR is drawn locally from the NAPAS/EMVCo string: no third-party image service sees the order.
const BRAND = { VIETQR: "VietQR", SEPAY: "SePay" };
export function VietQrPayment({ order, status }) {
  const [qr, setQr] = useState("");
  const [qrError, setQrError] = useState(false);
  const countdown = useCountdown(order.expiresAt);
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(order.qrCode, { errorCorrectionLevel: "M", margin: 2, width: 280, color: { dark: "#111111", light: "#ffffff" } })
      .then(url => { if (active) setQr(url); })
      .catch(() => { if (active) setQrError(true); });
    return () => { active = false; };
  }, [order.qrCode]);
  return (
    <section className="checkout-payment-panel vietqr-panel" aria-labelledby="vietqr-title">
      <header>
        <p className="vietqr-brand" aria-label={`Paid with ${BRAND[order.paymentMethod] || "VietQR"}`}>{BRAND[order.paymentMethod] || "VietQR"}</p>
        <h2 id="vietqr-title">Scan to pay</h2>
        <p>Open your banking app, scan the code and confirm. Keep this page open — it updates automatically when the payment arrives.</p>
      </header>
      <div className="vietqr-body">
        <div className="vietqr-code">
          {qr && <img src={qr} width="280" height="280" alt={`QR code to pay ${formatPrice(order.amount)} for order ${order.orderCode}`} />}
          {!qr && !qrError && <p role="status">Preparing QR code…</p>}
          {qrError && <p className="checkout-error" role="alert">Could not draw the QR code. Transfer manually with the details below.</p>}
          {qr && <button type="button" className="vietqr-copy vietqr-save" onClick={() => saveQrImage(qr, `LAH-${order.orderCode}-QR.png`)}>Save QR image</button>}
          {qr && <p className="vietqr-save-hint">Paying on this phone? Save the QR, then open your banking app and scan it from your photos.</p>}
          <p className="vietqr-timer" aria-live="off">Expires in <strong>{countdown}</strong></p>
        </div>
        <dl className="vietqr-details">
          <CopyRow label="Amount" value={order.amount} display={formatPrice(order.amount)} />
          <CopyRow label="Transfer content" value={order.transferContent} />
          <CopyRow label="Account number" value={order.bank.bankAccount} />
          <div className="vietqr-row"><dt>Account name</dt><dd><strong>{order.bank.accountName}</strong></dd></div>
          <div className="vietqr-row"><dt>Bank</dt><dd><strong>{order.bank.bankName || order.bank.bankCode}</strong></dd></div>
        </dl>
      </div>
      <p className="checkout-digital-note" role="status" aria-live="polite">
        {status === "PENDING_PAYMENT" ? "Waiting for your payment… Transfer the exact amount with the exact content so we can match it." : "Checking payment…"}
      </p>
    </section>
  );
}
