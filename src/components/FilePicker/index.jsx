// Pictures and documents for a step, one slot per thing asked for. Files stay
// in the browser (an object URL). "Use sample" fills a slot without a real file.

import { useRef } from "react";
import { FileText, ImagePlus, X } from "lucide-react";
import { uid } from "@/helpers/uid";

const SAMPLE = (slot) => `${slot.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-sample.${/doc|ccew|pack|report|confirmation/i.test(slot) ? "pdf" : "jpg"}`;

export function FileRow({ file, onRemove }) {
  return (
    <div className="list-row" style={{ alignItems: "center" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>
        {file.image ? <img src={file.url} alt="" className="file-thumb-sm" /> : <span className="file-thumb-sm"><FileText size={18} /></span>}
        <div style={{ minWidth: 0 }}>
          {file.url ? (
            <a className="row-title" href={file.url} target="_blank" rel="noreferrer">{file.name}</a>
          ) : (
            <span className="row-title">{file.name}</span>
          )}
          <div className="row-meta">{[file.slot, file.from].filter(Boolean).join(" · ")}</div>
        </div>
      </div>
      {onRemove ? (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onRemove} aria-label={`Remove ${file.name}`}>
          <X size={14} />
        </button>
      ) : null}
    </div>
  );
}

function Slot({ slot, files, onAdd, onRemove, readOnly }) {
  const inputRef = useRef(null);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span className="row-title">{slot}</span>
        {readOnly ? null : (
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => inputRef.current?.click()}>
              <ImagePlus size={14} /> Attach
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAdd([{ id: uid("file"), name: SAMPLE(slot), slot }])}>
              Use sample
            </button>
            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              aria-label={slot}
              onChange={(e) => {
                onAdd([...e.target.files].map((entry) => ({ id: uid("file"), name: entry.name, slot, url: URL.createObjectURL(entry), image: entry.type.startsWith("image/") })));
                e.target.value = "";
              }}
            />
          </div>
        )}
      </div>
      {files.length ? files.map((entry) => <FileRow key={entry.id} file={{ ...entry, slot: "" }} onRemove={readOnly ? null : () => onRemove(entry.id)} />) : <p className="row-meta" style={{ margin: "4px 0 0" }}>Nothing attached yet.</p>}
    </div>
  );
}

export default function FilePicker({ slots, files = [], onChange, readOnly = false }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {slots.map((slot) => (
        <Slot
          key={slot}
          slot={slot}
          readOnly={readOnly}
          files={files.filter((entry) => entry.slot === slot)}
          onAdd={(added) => onChange([...files, ...added])}
          onRemove={(id) => onChange(files.filter((entry) => entry.id !== id))}
        />
      ))}
    </div>
  );
}
