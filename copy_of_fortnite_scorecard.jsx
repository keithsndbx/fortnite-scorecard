import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// ... (rest of your imports and types remain unchanged)

// ---------- Helpers ----------
const scoreFor = (s: TeamStats) => s.wins * 5 + s.elims * 2 + s.damage * 0.01 + s.clutches * 3;
const STORAGE_KEY = "fortnite-league-state-v1";

export default function FortniteScoreApp() {
  // ... (your states remain unchanged)

  // ---------- Persistence ----------
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      setTeams(parsed.teams || []);
      setStats(parsed.stats || {});
      setLogos(parsed.logos || {});
      setStyles(parsed.styles || {});
      setSchedule(parsed.schedule || []);
      setBracket(parsed.bracket || []);
      setPlayoffsReady(parsed.playoffsReady || false);
      setCoachClutch(parsed.coachClutch || "");
      setPage(parsed.page || "teams");
    } catch {}
  }, []);

  useEffect(() => {
    const toSave = {
      teams,
      stats,
      logos,
      styles,
      schedule,
      bracket,
      playoffsReady,
      coachClutch,
      page,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [teams, stats, logos, styles, schedule, bracket, playoffsReady, coachClutch, page]);

  // ---------- Backup and Restore ----------
  const handleBackup = () => {
    const data = {
      teams,
      stats,
      logos,
      styles,
      schedule,
      bracket,
      playoffsReady,
      coachClutch,
      page,
    };
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fortnite-league-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestore = (file?: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        setTeams(parsed.teams || []);
        setStats(parsed.stats || {});
        setLogos(parsed.logos || {});
        setStyles(parsed.styles || {});
        setSchedule(parsed.schedule || []);
        setBracket(parsed.bracket || []);
        setPlayoffsReady(parsed.playoffsReady || false);
        setCoachClutch(parsed.coachClutch || "");
        setPage(parsed.page || "teams");
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      } catch (err) {
        alert("Failed to restore backup. File may be corrupted.");
      }
    };
    reader.readAsText(file);
  };

  // ---------- UI ----------
  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-center">🎮 SNDBX Fortnite League Scorecard</h1>

      {/* Nav */}
      <div className="flex justify-center gap-2 flex-wrap">
        {(["teams", "leaderboard", "schedule", "bracket"] as const).map((p) => (
          <Button key={p} onClick={() => setPage(p)} variant={page === p ? "default" : "outline"}>
            {p === "teams" && "Teams"}
            {p === "leaderboard" && "Leaderboard"}
            {p === "schedule" && "Schedule"}
            {p === "bracket" && "Playoff Bracket"}
          </Button>
        ))}
      </div>

      {/* TEAMS PAGE */}
      {page === "teams" && (
        <>
          {/* ... (rest of the Teams page stays the same) */}

          <div className="text-center space-y-4">
            {!confirmReset ? (
              <Button variant="destructive" onClick={() => setConfirmReset(true)}>
                Reset Season
              </Button>
            ) : (
              <div className="space-y-2">
                <p className="text-red-600 font-semibold">
                  ⚠️ Are you sure? This will erase teams, stats, schedule, and bracket.
                </p>
                <div className="flex gap-3 justify-center">
                  <Button variant="destructive" onClick={resetSeason}>Yes, Reset</Button>
                  <Button onClick={() => setConfirmReset(false)}>Cancel</Button>
                </div>
              </div>
            )}

            {/* Backup and Restore */}
            <div className="flex flex-col md:flex-row gap-3 justify-center">
              <Button onClick={handleBackup}>💾 Save Backup</Button>
              <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded border text-center">
                📂 Load Backup
                <input type="file" accept="application/json" className="hidden" onChange={(e) => handleRestore(e.target.files?.[0])} />
              </label>
            </div>
          </div>
        </>
      )}

      {/* ... (rest of the Leaderboard, Schedule, and Bracket pages stay the same) */}
    </div>
  );
}
