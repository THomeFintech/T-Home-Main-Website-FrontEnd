import { useState } from "react";
import { Sparkles, RefreshCw, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { summarizeChatbotConversation } from "../api/superAdminApi";

const URGENCY_BADGE = {
  high: "bg-rose-50 text-rose-700 border-rose-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-slate-100 text-slate-600 border-slate-200",
};

const STAGE_LABEL = {
  exploring: "Exploring",
  comparing: "Comparing",
  ready_to_apply: "Ready to Apply",
  support: "Support",
  other: "General",
};

const STATUS_BADGE = {
  done: "bg-emerald-50 text-emerald-700 border-emerald-200",
  skipped: "bg-slate-100 text-slate-600 border-slate-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  failed: "bg-rose-50 text-rose-700 border-rose-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function ChatbotSummaryCard({
  sessionId,
  summaryStatus,
  summaryText,
  summary,
  summarizedAt,
  hasMessages = true,
  onSummaryUpdated,
}) {
  const [generating, setGenerating] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const resolvedText = summaryText || summary?.summary || "";
  const status = summaryStatus || (resolvedText ? "done" : "pending");

  async function handleGenerate() {
    if (!sessionId || generating) return;
    try {
      setGenerating(true);
      setErrMsg("");
      const res = await summarizeChatbotConversation(sessionId);
      if (res?.success && res?.data && onSummaryUpdated) {
        onSummaryUpdated(res.data);
      }
    } catch (err) {
      setErrMsg(err?.message || "Could not generate conversation summary.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 space-y-2.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-bold text-slate-800">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Conversation Summary</span>
          <span
            className={`ml-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold uppercase ${
              STATUS_BADGE[status] || STATUS_BADGE.pending
            }`}
          >
            {status === "skipped" ? "Greeting Only" : status}
          </span>
        </div>

        {sessionId && hasMessages && (
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 transition"
          >
            <RefreshCw className={`w-3 h-3 ${generating ? "animate-spin" : ""}`} />
            {generating ? "Summarizing..." : resolvedText ? "Refresh" : "Generate Summary"}
          </button>
        )}
      </div>

      {errMsg && (
        <div className="flex items-center gap-1.5 text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errMsg}</span>
        </div>
      )}

      {resolvedText ? (
        <>
          <p className="text-slate-700 leading-relaxed">{resolvedText}</p>

          {summary && (
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {summary.stage && (
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-medium text-[10px]">
                    Stage: {STAGE_LABEL[summary.stage] || summary.stage}
                  </span>
                )}
                {summary.urgency && (
                  <span
                    className={`px-2 py-0.5 rounded-md border font-semibold text-[10px] uppercase ${
                      URGENCY_BADGE[summary.urgency] || URGENCY_BADGE.low
                    }`}
                  >
                    Urgency: {summary.urgency}
                  </span>
                )}
                {summary.loan_type && (
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 font-medium text-[10px]">
                    Topic: {summary.loan_type.replace(/_/g, " ")}
                  </span>
                )}
                {summary.language && (
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] uppercase">
                    Lang: {summary.language}
                  </span>
                )}
              </div>

              {Array.isArray(summary.key_questions) && summary.key_questions.length > 0 && (
                <div className="text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-700">Key questions: </span>
                  {summary.key_questions.join(" · ")}
                </div>
              )}

              {Array.isArray(summary.unanswered_questions) &&
                summary.unanswered_questions.length > 0 && (
                  <div className="text-[11px] text-amber-800 bg-amber-50/70 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    <span className="font-semibold">Unanswered: </span>
                    {summary.unanswered_questions.join(" · ")}
                  </div>
                )}

              {summary.next_action && (
                <div className="flex items-start gap-1.5 text-[11px] text-emerald-800 bg-emerald-50/70 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-semibold">Next action:</strong> {summary.next_action}
                  </span>
                </div>
              )}
            </div>
          )}

          {summarizedAt && (
            <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-0.5">
              <Clock className="w-3 h-3" />
              <span>
                Updated{" "}
                {new Date(summarizedAt).toLocaleString("en-IN", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          )}
        </>
      ) : (
        <p className="text-[11px] text-slate-500">
          {hasMessages
            ? "Summary will be generated automatically once the session goes idle or logs out, or click Generate Summary now."
            : "No messages recorded in this session yet."}
        </p>
      )}
    </div>
  );
}
