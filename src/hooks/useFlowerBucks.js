import { useEffect, useRef, useState } from "react";

export default function useFlowerBucks() {
  const [wallet, setWallet] = useState(undefined);
  const session = useRef(null);
  const reviewing = useRef(false);
  useEffect(() => {
    let active = true;
    import("../rewards/session.js").then(({ connect }) => {
      if (active) session.current = connect(setWallet, () => reviewing.current);
    }).catch(() => { if (active) setWallet(null); });
    return () => {
      active = false;
      session.current?.disconnect();
      session.current = null;
    };
  }, []);
  const theme = wallet === undefined ? undefined : wallet?.state.selectedTheme ?? "meadow";
  useEffect(() => {
    if (theme) document.documentElement.dataset.flowerTheme = theme;
  }, [theme]);
  return { wallet, session, reviewing };
}
