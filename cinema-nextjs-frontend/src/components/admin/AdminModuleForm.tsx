"use client";

import TinyMCEEditor from "@/components/TinyMCEEditor";
import type { FormEvent } from "react";

type Row = Record<string, unknown>;

type Field = {
  key: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "datetime-local"
    | "textarea"
    | "file"
    | "richtext"
    | "select";
  required?: boolean;
  options?: {
    value: string;
    label: string;
  }[];
};

type Props = {
  moduleKey: string;
  fields: Field[];
  form: Record<string, string>;
  setForm: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  selectedFiles: Record<string, File | null>;
  setSelectedFiles: React.Dispatch<
    React.SetStateAction<Record<string, File | null>>
  >;
  editing: Row | null;
  roomOptions: Row[];
  movieOptions: Row[];
  selectedMovie: Row | undefined;
  calculatedEndTime: string;
  minShowtimeDate: string;
  busy: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export default function AdminModuleForm({
  moduleKey,
  fields,
  form,
  setForm,
  selectedFiles,
  setSelectedFiles,
  editing,
  roomOptions,
  movieOptions,
  selectedMovie,
  calculatedEndTime,
  minShowtimeDate,
  busy,
  onSubmit,
  onClose,
}: Props) {
  function show(value: unknown): string {
    if (value === null || value === undefined || value === "") {
      return "—";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  }

  return (
    <div
      className="admin-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <form className="panel admin-modal" onSubmit={onSubmit}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h5 fw-bold mb-0">
            {editing ? "Cập nhật dữ liệu" : "Thêm mới"}
          </h2>

          <button type="button" className="icon-button" onClick={onClose}>
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="row g-3">
          {fields.map((field) => (
            <div
              className={
                field.type === "textarea" || field.type === "richtext"
                  ? "col-12"
                  : "col-12 col-md-6"
              }
              key={field.key}
            >
              <label className="form-label">
                {field.label}
                {field.required ? " *" : ""}
              </label>

              {field.type === "richtext" ? (
                <TinyMCEEditor
                  value={form[field.key] ?? ""}
                  onChange={(value) =>
                    setForm((old) => ({
                      ...old,
                      [field.key]: value,
                    }))
                  }
                />
              ) : field.type === "file" ? (
                <div>
                  <input
                    className="form-control"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;

                      setSelectedFiles((old) => ({
                        ...old,
                        [field.key]: file,
                      }));
                    }}
                  />

                  {selectedFiles[field.key] && (
                    <div className="small text-success mt-2">
                      Đã chọn: {selectedFiles[field.key]?.name}
                    </div>
                  )}

                  {selectedFiles[field.key] ? (
                    <div className="mt-2">
                      <img
                        src={URL.createObjectURL(selectedFiles[field.key]!)}
                        alt={field.label}
                        style={{
                          width: field.key === "posterUrl" ? 100 : "100%",
                          maxWidth: field.key === "bannerUrl" ? 320 : 100,
                          height: field.key === "posterUrl" ? 145 : 120,
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />
                    </div>
                  ) : form[field.key] ? (
                    <div className="mt-2">
                      <img
                        src={form[field.key]}
                        alt={field.label}
                        style={{
                          width: field.key === "posterUrl" ? 100 : "100%",
                          maxWidth: field.key === "bannerUrl" ? 320 : 100,
                          height: field.key === "posterUrl" ? 145 : 120,
                          objectFit: "cover",
                          borderRadius: 8,
                        }}
                      />

                      <div className="small text-secondary mt-1">
                        Ảnh hiện tại
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : field.type === "select" ? (
                <select
                  className="form-select"
                  required={field.required}
                  value={form[field.key] ?? ""}
                  onChange={(e) =>
                    setForm((old) => ({
                      ...old,
                      [field.key]: e.target.value,
                    }))
                  }
                >
                  <option value="">-- Chọn {field.label} --</option>

                  {field.key === "roomId" &&
                    roomOptions.map((room) => (
                      <option
                        key={String(room.roomId)}
                        value={String(room.roomId)}
                      >
                        {String(room.roomName ?? `Phòng ${room.roomId}`)}
                      </option>
                    ))}

                  {field.key === "movieId" &&
                    movieOptions.map((movie) => (
                      <option
                        key={String(movie.movieId)}
                        value={String(movie.movieId)}
                      >
                        {String(movie.title ?? `Phim ${movie.movieId}`)}
                        {Number(movie.durationMin) > 0
                          ? ` (${movie.durationMin} phút)`
                          : ""}
                      </option>
                    ))}

                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  className="form-control"
                  rows={5}
                  required={field.required}
                  value={form[field.key] ?? ""}
                  onChange={(e) =>
                    setForm((old) => ({
                      ...old,
                      [field.key]: e.target.value,
                    }))
                  }
                />
              ) : field.type === "datetime-local" &&
                moduleKey === "showtimes" &&
                field.key === "endTime" ? (
                <input
                  className="form-control"
                  type="datetime-local"
                  value={calculatedEndTime}
                  readOnly
                />
              ) : (
                <input
                  className="form-control"
                  type={field.type ?? "text"}
                  required={field.required}
                  min={
                    moduleKey === "showtimes" && field.key === "startTime"
                      ? minShowtimeDate
                        ? `${minShowtimeDate}T00:00`
                        : undefined
                      : undefined
                  }
                  value={form[field.key] ?? ""}
                  onChange={(e) =>
                    setForm((old) => ({
                      ...old,
                      [field.key]: e.target.value,
                    }))
                  }
                />
              )}
            </div>
          ))}
        </div>

        {moduleKey === "showtimes" && (
          <div className="alert alert-info mt-3 mb-0">
            <strong>Tự động tính thời gian chiếu</strong>

            <div className="small mt-1">
              Thời lượng phim:{" "}
              {selectedMovie
                ? `${show(selectedMovie.durationMin)} phút`
                : "Chưa chọn phim"}
            </div>

            <div className="small">
              Thời gian kết thúc sẽ tự động tính từ giờ bắt đầu và thời lượng
              phim. Các suất chiếu trong cùng phòng phải cách nhau tối thiểu 60
              phút.
            </div>
          </div>
        )}

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            className="btn-outline-cinema"
            onClick={onClose}
          >
            Đóng
          </button>

          <button
            type="submit"
            className="btn-primary-cinema"
            disabled={busy || (moduleKey === "showtimes" && !calculatedEndTime)}
          >
            {busy ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </form>
    </div>
  );
}
