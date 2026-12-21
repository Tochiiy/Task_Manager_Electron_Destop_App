import type { CSSProperties, ReactNode } from "react";
import type { IconType } from "react-icons";

type PanelProps = {
  icon: IconType;
  title: string;
  value: string;
  meta: string;
  color: string;
  children: ReactNode;
};

export function Panel({ icon: Icon, title, value, meta, color, children }: PanelProps) {
  return (
    <div className="panel" style={{ "--accent": color } as CSSProperties}>
      <div className="panel-head">
        <div>
          <div className="panel-title">
            <Icon size={14} />
            {title}
          </div>
          <div className="panel-value">{value}</div>
        </div>
        <div className="panel-meta" title={meta}>
          {meta}
        </div>
      </div>
      <div className="panel-body">{children}</div>
    </div>
  );
}
