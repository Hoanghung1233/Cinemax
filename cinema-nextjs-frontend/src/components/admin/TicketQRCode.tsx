"use client";

import { QRCodeSVG } from "qrcode.react";

type Props = {
  qrCode: string;
};

export default function TicketQRCode({ qrCode }: Props) {
  if (!qrCode) return null;

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border bg-white p-5">
      <QRCodeSVG value={qrCode} size={220} level="H" includeMargin />

      <p className="break-all text-center text-sm font-medium text-gray-800">
        {qrCode}
      </p>
    </div>
  );
}
