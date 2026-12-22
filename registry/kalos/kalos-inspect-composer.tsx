"use client";

import { ArrowUp, ChevronDown, Hand, Mic, Plus } from "lucide-react";
import { InspectScene, type InspectProps } from "@/components/ui/kalos-inspect";

function ComposerCard({ message, mode, faded, inspectFooter }: {
  message: string; mode: string; faded?: boolean; inspectFooter: boolean;
}) {
  return (
    <div data-inspect-card="" className="kin-composer">
      <div className="kin-write">
        <span className="kin-message" data-inspect-row={faded ? undefined : "Message"}>{message}</span>
        <div className="kin-toolbar" data-inspect-row={faded ? undefined : "Toolbar"}>
          <span><Plus size={16}/></span>
          <span className="kin-mode"><Hand size={16}/>{mode}<ChevronDown size={14}/></span>
          <span><Mic size={16}/></span>
          <span className="kin-send"><ArrowUp size={16}/></span>
        </div>
      </div>
      <div className="kin-footer" data-inspect-row={inspectFooter ? "Footer" : undefined}>
        <span>
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path fill="#39bafb" d="M1 4Q1 2 3 2H6L8 4H13Q15 4 15 6V12H1Z"/>
            <rect fill="#74d5ff" x=".5" y="5.5" width="15" height="8.5" rx="2"/>
          </svg>
          Work in a folder
        </span>
        <span>Connect apps
          <span className="kin-apps">
            <svg viewBox="0 0 24 20" fill="none" strokeWidth="5">
              <path stroke="#4285f4" d="M3 19V4"/><path stroke="#34a853" d="M21 19V4"/>
              <path stroke="#ea4335" d="M1.5 3 12 11 22.5 3"/><path stroke="#fbbc04" d="M21 4V9"/>
            </svg>
            <svg viewBox="0 0 256 256" fill="currentColor"><g> <path d="M53.8412698,161.320635 C53.8412698,176.152381 41.8539683,188.139683 27.0222222,188.139683 C12.1904762,188.139683 0.203174603,176.152381 0.203174603,161.320635 C0.203174603,146.488889 12.1904762,134.501587 27.0222222,134.501587 L53.8412698,134.501587 L53.8412698,161.320635 Z M67.2507937,161.320635 C67.2507937,146.488889 79.2380952,134.501587 94.0698413,134.501587 C108.901587,134.501587 120.888889,146.488889 120.888889,161.320635 L120.888889,228.368254 C120.888889,243.2 108.901587,255.187302 94.0698413,255.187302 C79.2380952,255.187302 67.2507937,243.2 67.2507937,228.368254 L67.2507937,161.320635 Z" fill="#E01E5A"></path> <path d="M94.0698413,53.6380952 C79.2380952,53.6380952 67.2507937,41.6507937 67.2507937,26.8190476 C67.2507937,11.9873016 79.2380952,-7.10542736e-15 94.0698413,-7.10542736e-15 C108.901587,-7.10542736e-15 120.888889,11.9873016 120.888889,26.8190476 L120.888889,53.6380952 L94.0698413,53.6380952 Z M94.0698413,67.2507937 C108.901587,67.2507937 120.888889,79.2380952 120.888889,94.0698413 C120.888889,108.901587 108.901587,120.888889 94.0698413,120.888889 L26.8190476,120.888889 C11.9873016,120.888889 0,108.901587 0,94.0698413 C0,79.2380952 11.9873016,67.2507937 26.8190476,67.2507937 L94.0698413,67.2507937 Z" fill="#36C5F0"></path> <path d="M201.549206,94.0698413 C201.549206,79.2380952 213.536508,67.2507937 228.368254,67.2507937 C243.2,67.2507937 255.187302,79.2380952 255.187302,94.0698413 C255.187302,108.901587 243.2,120.888889 228.368254,120.888889 L201.549206,120.888889 L201.549206,94.0698413 Z M188.139683,94.0698413 C188.139683,108.901587 176.152381,120.888889 161.320635,120.888889 C146.488889,120.888889 134.501587,108.901587 134.501587,94.0698413 L134.501587,26.8190476 C134.501587,11.9873016 146.488889,-1.42108547e-14 161.320635,-1.42108547e-14 C176.152381,-1.42108547e-14 188.139683,11.9873016 188.139683,26.8190476 L188.139683,94.0698413 Z" fill="#2EB67D"></path> <path d="M161.320635,201.549206 C176.152381,201.549206 188.139683,213.536508 188.139683,228.368254 C188.139683,243.2 176.152381,255.187302 161.320635,255.187302 C146.488889,255.187302 134.501587,243.2 134.501587,228.368254 L134.501587,201.549206 L161.320635,201.549206 Z M161.320635,188.139683 C146.488889,188.139683 134.501587,176.152381 134.501587,161.320635 C134.501587,146.488889 146.488889,134.501587 161.320635,134.501587 L228.571429,134.501587 C243.403175,134.501587 255.390476,146.488889 255.390476,161.320635 C255.390476,176.152381 243.403175,188.139683 228.571429,188.139683 L161.320635,188.139683 Z" fill="#ECB22E"></path> </g> </svg>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="5">
              <path stroke="#ff4568" d="m4 10 8-6 8 6"/>
              <path stroke="#7b68ee" d="M2 15q10 13 20 0"/>
              <path stroke="#ffb01c" d="m12 4 8 6"/><path stroke="#21c9fd" d="M12 21q5 0 10-6"/>
            </svg>
          </span>
        </span>
      </div>
    </div>
  );
}

export function KalosInspectComposer({
  message = "Ask the agents to ship the new pricing page",
  above = "Summarize the pricing research for the team", mode = "Auto", mirror = true, ...props
}: InspectProps & { message?: string; above?: string | null; mode?: string }) {
  return (
    <InspectScene mirror={mirror} {...props}>
      <ComposerCard message={message} mode={mode} inspectFooter={above === null} />
      {above !== null && <div className="kin-above"><ComposerCard message={above} mode={mode} faded inspectFooter /></div>}
    </InspectScene>
  );
}
