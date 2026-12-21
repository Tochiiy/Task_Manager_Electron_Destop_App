import { LuMinus, LuMoon, LuSquare, LuSun, LuX } from "react-icons/lu";
import logo from "../assets/logo/AppLgo.png";
import { useTheme } from "../hooks/useTheme";

type TitlebarProps = {
  title: string;
  subtitle: string;
};

export function Titlebar({ title, subtitle }: TitlebarProps) {
  const [theme, toggleTheme] = useTheme();
  const themeLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <header className="titlebar">
      <div className="titlebar-brand" onDoubleClick={() => void window.api.windowAction("MAXIMIZE")}>
        <img className="titlebar-logo" src={logo} alt="" />
        <div>
          <div className="titlebar-title">{title}</div>
          <div className="titlebar-subtitle">{subtitle}</div>
        </div>
      </div>
      <div className="titlebar-actions">
        <button
          type="button"
          className="theme-toggle"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={toggleTheme}
        >
          {theme === "dark" ? <LuSun size={15} /> : <LuMoon size={15} />}
        </button>
        <button type="button" aria-label="Minimize" title="Minimize" onClick={() => void window.api.windowAction("MINIMIZE")}>
          <LuMinus size={15} />
        </button>
        <button type="button" aria-label="Maximize" title="Maximize" onClick={() => void window.api.windowAction("MAXIMIZE")}>
          <LuSquare size={13} />
        </button>
        <button type="button" aria-label="Close" title="Close" onClick={() => void window.api.windowAction("CLOSE")}>
          <LuX size={15} />
        </button>
      </div>
    </header>
  );
}
