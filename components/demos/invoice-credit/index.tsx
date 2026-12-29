"use client";

import { KalosInvoiceCredit, type InvoiceCreditProps } from "@/registry/kalos/blocks/invoice-credit/component";

export default function KalosInvoiceCreditPreview({ appearance = "clean" }: Pick<InvoiceCreditProps, "appearance">) {
  return <div className="ki-preview"><div className="ki-preview-inner"><KalosInvoiceCredit appearance={appearance} /></div></div>;
}
