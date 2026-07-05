import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getContent, updateContent, verifyPasscode } from "./api";

const EditCtx = createContext(null);

export const EditProvider = ({ children }) => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [passcode, setPasscode] = useState(() => localStorage.getItem("luna_pass") || "");

  const refresh = useCallback(async () => {
    setLoading(true);
    const c = await getContent();
    setContent(c);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  // Verify stored passcode on load
  useEffect(() => {
    (async () => {
      if (passcode) {
        const ok = await verifyPasscode(passcode);
        if (!ok) {
          setPasscode("");
          localStorage.removeItem("luna_pass");
        }
      }
    })();
  }, []); // eslint-disable-line

  const login = async (code) => {
    const ok = await verifyPasscode(code);
    if (ok) {
      setPasscode(code);
      localStorage.setItem("luna_pass", code);
      setEditMode(true);
    }
    return ok;
  };

  const logout = () => {
    setPasscode("");
    localStorage.removeItem("luna_pass");
    setEditMode(false);
  };

  const save = async (patch) => {
    if (!passcode) throw new Error("not authenticated");
    const updated = await updateContent(patch, passcode);
    setContent(updated);
    return updated;
  };

  return (
    <EditCtx.Provider value={{
      content, setContent, loading,
      editMode, setEditMode,
      passcode, login, logout, save, refresh,
    }}>
      {children}
    </EditCtx.Provider>
  );
};

export const useEdit = () => useContext(EditCtx);
