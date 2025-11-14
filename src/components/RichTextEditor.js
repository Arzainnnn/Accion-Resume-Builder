import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Box, Typography } from "@mui/material";

// 🧩 Reusable Rich Text Editor
const RichTextEditor = ({ label, value, onChange, placeholder }) => (
  <Box sx={{ mb: 2, width: "100%" }}>
    {label && (
      <Typography variant="subtitle2" color="text.primary" sx={{ mb: 1 }}>
        {label}
      </Typography>
    )}
    <Box>
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        modules={{
          toolbar: [
            ["bold", "italic", "underline"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["clean"],
          ],
        }}
        formats={["bold", "italic", "underline", "list", "bullet"]}
      />
    </Box>
  </Box>
);

export default RichTextEditor;
