"use client";

import { Editor } from "@tinymce/tinymce-react";

interface TinyMCEEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function TinyMCEEditor({ value, onChange }: TinyMCEEditorProps) {
  return (
    <Editor
      apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || "no-api-key"}
      value={value}
      onEditorChange={(content) => onChange(content)}
      init={{
        height: 500,
        menubar: true,
        language: "vi",
        plugins: [
          "advlist",
          "autolink",
          "lists",
          "link",
          "image",
          "charmap",
          "searchreplace",
          "visualblocks",
          "code",
          "fullscreen",
          "table",
          "wordcount",
        ],
        toolbar:
          "undo redo | blocks | fontfamily fontsize | " +
          "bold italic underline strikethrough | " +
          "forecolor backcolor | " +
          "alignleft aligncenter alignright alignjustify | " +
          "bullist numlist | outdent indent | " +
          "link image table | removeformat | code fullscreen",
        content_style: `
          body {
            font-family: Arial, sans-serif;
            font-size: 15px;
            line-height: 1.8;
            padding: 15px;
          }
        `,
        branding: false,
        resize: true,
      }}
    />
  );
}
