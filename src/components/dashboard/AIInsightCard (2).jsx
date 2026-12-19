import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, AlertTriangle, ArrowRight, Lightbulb, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import api from "../../api/axios";

const currency = (value) => `₹${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;

export default function AIInsightCard() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/ai/overview")
      .then((response) => {
        if (active) setOverview(response.data?.data || null);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || "AI insights are temporarily unavailable.");
      });
    return () => { active = false; };
  }, []);

  return (
    <section style={{ margin: "20px 0", padding: 20, borderRadius: 20, border: "1px solid var(--border)", background: "var(--surface)", boxShadow: "var(--shadow)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 38, height: 38, borderRadius: 12, display: "grid", placeItems: "center", color: "var(--primary)", background: "rgba(79,99,245,.12)" }}><Sparkles size={19} /></span>
          <div><div style={{ fontWeight: 800, color: "var(--text)" }}>Finova AI Intelligence</div><div style={{ fontSize: 12, color: "var(--text-soft)" }}>Live analysis from your saved financial records</div></div>
        </div>
        <Link to="/ai" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--primary)", textDecoration: "none", fontWeight: 700, fontSize: 13 }}>Open AI Assistant <ArrowRight size={15} /></Link>
      </div>
      {error ? <div style={{ color: "var(--text-soft)", fontSize: 13 }}>{error}</div> : !overview ? <div style={{ color: "var(--text-soft)", fontSize: 13 }}>Loading your financial insights…</div> : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
            <Metric icon={<ShieldCheck size={16} />} label="Health score" value={`${overview.financialHealth?.score ?? 0}/100`} detail={overview.financialHealth?.label || "Indicative score"} />
            <Metric icon={<Wallet size={16} />} label="Budget remaining" value={currency(overview.budgetSummary?.remaining)} detail={overview.budgetSummary?.utilization == null ? "No budget configured" : `${overview.budgetSummary.utilization}% used`} />
            <Metric icon={<Activity size={16} />} label="Savings progress" value={`${overview.savings?.progress ?? 0}%`} detail={`${currency(overview.savings?.saved)} saved`} />
            <Metric icon={<Lightbulb size={16} />} label="Spend projection" value={currency(overview.forecast?.projectedMonthlySpend)} detail="Month-end run-rate estimate" />
          </div>
          <div style={{ marginTop: 14, display: "grid", gap: 7 }}>
            {(overview.alerts || []).slice(0, 3).map((alert, index) => <div key={`${alert.type}-${index}`} style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: 10, borderRadius: 11, background: alert.severity === "high" ? "rgba(244,63,94,.09)" : "rgba(245,158,11,.10)", color: "var(--text)", fontSize: 13 }}><AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />{alert.message}</div>)}
            {!overview.alerts?.length && <div style={{ color: "var(--text-soft)", fontSize: 13 }}>No budget threshold alerts based on the data currently recorded.</div>}
          </div>
        </>
      )}
    </section>
  );
}

function Metric({ icon, label, value, detail }) {
  return <div style={{ padding: 13, borderRadius: 13, background: "var(--surface-soft)", border: "1px solid var(--border)", minWidth: 0 }}><div style={{ display: "flex", gap: 6, alignItems: "center", color: "var(--text-soft)", fontSize: 11, fontWeight: 700 }}>{icon}{label}</div><div style={{ fontSize: 21, fontWeight: 800, color: "var(--text)", marginTop: 7 }}>{value}</div><div style={{ color: "var(--text-soft)", fontSize: 11, marginTop: 3 }}>{detail}</div></div>;
}
