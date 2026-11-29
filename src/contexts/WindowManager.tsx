"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import type { AppId, FaceId, ProjectId, ProjectViewTab } from "@/types/content";
import { sound } from "@/lib/sound";
import {
  initialWindowsState,
  windowsReducer,
  type WindowsState,
} from "@/lib/windows/reducer";

interface WindowManagerValue {
  state: WindowsState;
  activeProject: ProjectId;
  activeProjectTab: ProjectViewTab;
  setActiveProject: (id: ProjectId, tab?: ProjectViewTab) => void;
  setActiveProjectTab: (tab: ProjectViewTab) => void;
  exploredFaces: readonly FaceId[];
  markExplored: (face: FaceId) => void;
  tutorialOpen: boolean;
  openTutorial: () => void;
  closeTutorial: () => void;
  resumeOpen: boolean;
  openResume: () => void;
  closeResume: () => void;
  recruiterOpen: boolean;
  openRecruiter: () => void;
  closeRecruiter: () => void;
  open: (id: AppId) => void;
  openProject: (projectId: ProjectId, tab?: ProjectViewTab) => void;
  toggle: (id: AppId) => void;
  focus: (id: AppId) => void;
  minimize: (id: AppId) => void;
  restore: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  requestClose: (id: AppId) => void;
  finalizeClose: (id: AppId) => void;
  move: (id: AppId, x: number, y: number) => void;
  closeActive: () => void;
}

const WindowManagerContext = createContext<WindowManagerValue | null>(null);

const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });

export function WindowManagerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(windowsReducer, initialWindowsState);
  const [activeProject, setActiveProjectState] = useState<ProjectId>("flow");
  const [activeProjectTab, setActiveProjectTab] = useState<ProjectViewTab>("overview");
  const [exploredFaces, setExploredFaces] = useState<FaceId[]>([]);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [recruiterOpen, setRecruiterOpen] = useState(false);

  const setActiveProject = useCallback((id: ProjectId, tab?: ProjectViewTab) => {
    setActiveProjectState(id);
    if (tab) setActiveProjectTab(tab);
  }, []);

  const markExplored = useCallback((face: FaceId) => {
    setExploredFaces((prev) => (prev.includes(face) ? prev : [...prev, face]));
  }, []);

  const openTutorial = useCallback(() => {
    sound.play("discover");
    setTutorialOpen(true);
  }, []);

  const closeTutorial = useCallback(() => {
    setTutorialOpen(false);
  }, []);

  const openResume = useCallback(() => {
    sound.play("open");
    setRecruiterOpen(false);
    setResumeOpen(true);
  }, []);

  const closeResume = useCallback(() => {
    sound.play("close");
    setResumeOpen(false);
  }, []);

  const openRecruiter = useCallback(() => {
    sound.play("open");
    setResumeOpen(false);
    setRecruiterOpen(true);
  }, []);

  const closeRecruiter = useCallback(() => {
    sound.play("close");
    setRecruiterOpen(false);
  }, []);

  const open = useCallback((id: AppId) => {
    sound.play("open");
    dispatch({ type: "open", id, viewport: viewport() });
  }, []);

  const openProject = useCallback(
    (projectId: ProjectId, tab: ProjectViewTab = "overview") => {
      setActiveProjectState(projectId);
      setActiveProjectTab(tab);
      setRecruiterOpen(false);
      sound.play("open");
      dispatch({ type: "open", id: "projects", viewport: viewport() });
    },
    [],
  );

  const toggle = useCallback((id: AppId) => {
    sound.play("click");
    dispatch({ type: "toggle", id, viewport: viewport() });
  }, []);

  const focus = useCallback((id: AppId) => dispatch({ type: "focus", id }), []);

  const minimize = useCallback((id: AppId) => {
    sound.play("click");
    dispatch({ type: "minimize", id });
  }, []);

  const restore = useCallback((id: AppId) => {
    sound.play("open");
    dispatch({ type: "restore", id });
  }, []);

  const toggleMaximize = useCallback((id: AppId) => {
    sound.play("click");
    dispatch({ type: "toggleMaximize", id });
  }, []);

  const requestClose = useCallback((id: AppId) => {
    sound.play("close");
    dispatch({ type: "requestClose", id });
  }, []);

  const finalizeClose = useCallback((id: AppId) => dispatch({ type: "close", id }), []);

  const move = useCallback(
    (id: AppId, x: number, y: number) => dispatch({ type: "move", id, x, y }),
    [],
  );

  const focused = state.focused;
  const closeActive = useCallback(() => {
    if (focused) {
      sound.play("close");
      dispatch({ type: "requestClose", id: focused });
    }
  }, [focused]);

  const value = useMemo(
    () => ({
      state,
      activeProject,
      activeProjectTab,
      setActiveProject,
      setActiveProjectTab,
      exploredFaces,
      markExplored,
      tutorialOpen,
      openTutorial,
      closeTutorial,
      resumeOpen,
      openResume,
      closeResume,
      recruiterOpen,
      openRecruiter,
      closeRecruiter,
      open,
      openProject,
      toggle,
      focus,
      minimize,
      restore,
      toggleMaximize,
      requestClose,
      finalizeClose,
      move,
      closeActive,
    }),
    [
      state,
      activeProject,
      activeProjectTab,
      setActiveProject,
      exploredFaces,
      markExplored,
      tutorialOpen,
      openTutorial,
      closeTutorial,
      resumeOpen,
      openResume,
      closeResume,
      recruiterOpen,
      openRecruiter,
      closeRecruiter,
      open,
      openProject,
      toggle,
      focus,
      minimize,
      restore,
      toggleMaximize,
      requestClose,
      finalizeClose,
      move,
      closeActive,
    ],
  );

  return (
    <WindowManagerContext.Provider value={value}>
      {children}
    </WindowManagerContext.Provider>
  );
}

export function useWindows(): WindowManagerValue {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) throw new Error("useWindows precisa estar dentro de <WindowManagerProvider>");
  return ctx;
}
