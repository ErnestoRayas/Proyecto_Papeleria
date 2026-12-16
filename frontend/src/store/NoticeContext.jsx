import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Notices live in their own contexts so showing, pausing or closing a toast
// never re-renders the catalog, the cart or anything else that reads the shop state.
const NoticeStateContext = createContext(null);
const NoticeActionsContext = createContext(null);

export function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null);
  const [paused, setPaused] = useState(false);

  const notify = useCallback((message, type = 'success', action = null) => {
    setPaused(false);
    setNotice({ message, type, action, id: Date.now() });
  }, []);
  const dismiss = useCallback(() => setNotice(null), []);

  useEffect(() => {
    if (!notice || paused) return;
    const timer = setTimeout(() => setNotice(null), 6500);
    return () => clearTimeout(timer);
  }, [notice, paused]);

  const actions = useMemo(() => ({ notify, dismiss, setPaused }), [notify, dismiss]);
  return (
    <NoticeActionsContext.Provider value={actions}>
      <NoticeStateContext.Provider value={notice}>{children}</NoticeStateContext.Provider>
    </NoticeActionsContext.Provider>
  );
}

/** Stable actions: components using only this hook do not re-render when a notice changes. */
export const useNotify = () => useContext(NoticeActionsContext);
/** The visible notice, for the component that draws it. */
export const useNotice = () => useContext(NoticeStateContext);
