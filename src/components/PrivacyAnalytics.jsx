import { Analytics, track } from "@vercel/analytics/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createAiReferralRecorder, hasStoredAnalyticsIdentity, isSafeAnalyticsReferrer, privacyOptOut, sanitiseAnalyticsEvent,
} from "../utils/aiReferrals.js";

const recordReferral = createAiReferralRecorder();
const browserPermitsAnalytics = () => typeof window !== "undefined"
  && !privacyOptOut(window.navigator, window.doNotTrack)
  && !hasStoredAnalyticsIdentity(key => window.localStorage.getItem(key))
  && isSafeAnalyticsReferrer(document.referrer);

export default function PrivacyAnalytics({ publicPaths, origin }) {
  const [enabled, setEnabled] = useState(false);
  const paths = useMemo(() => new Set(publicPaths), [publicPaths]);
  const beforeSend = useCallback(event => browserPermitsAnalytics()
    ? sanitiseAnalyticsEvent(event, paths, origin) : null, [paths, origin]);

  useEffect(() => {
    // No analytics script on previews, local development, unknown/private pages,
    // opt-out visits, or visits with a potentially sensitive full referrer.
    setEnabled(Boolean(beforeSend({ type: "pageview", url: window.location.href })));
  }, [beforeSend]);

  useEffect(() => {
    if (enabled && browserPermitsAnalytics()) {
      // The child Analytics effect installs the provider queue before this
      // parent effect. A blocked/disabled collector does not affect the app.
      recordReferral(track, document.referrer, window.location.search);
    }
  }, [enabled]);

  return enabled ? <Analytics beforeSend={beforeSend} debug={false} /> : null;
}
