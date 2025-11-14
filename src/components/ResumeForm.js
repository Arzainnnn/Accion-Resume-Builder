import {
  Box,
  Paper,
  Stack,
  Button,
  Checkbox,
  TextField,
  Typography,
  IconButton,
  FormControlLabel,
} from "@mui/material";
import moment from "moment";
import RichTextEditor from "./RichTextEditor";
import { Add, Delete } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

const toISO = (date) => (date ? moment(date).toISOString() : null);
const fromISO = (date) => (date ? moment(date) : null);

export const ResumeForm = ({ data, onChange }) => {
  // 🔧 Helper to update nested personal info
  const updatePersonalInfo = (field, value) =>
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value },
    });

  // 🔧 Generic helper for list updates (reusable for experience/education)
  const updateList = (listName, id, field, value) =>
    onChange({
      ...data,
      [listName]: data[listName].map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });

  const addItem = (listName, newItem) =>
    onChange({ ...data, [listName]: [...data[listName], newItem] });

  const removeItem = (listName, id) =>
    onChange({
      ...data,
      [listName]: data[listName].filter((item) => item.id !== id),
    });

  // Remove only truly empty paragraph wrappers at start/end.
  // If html is only empty paragraphs -> return empty string.
  const cleanHtml = (html) => {
    if (!html) return "";

    // Normalize NBSPs and whitespace for checks
    const normalized = html.replace(/&nbsp;/g, "").replace(/\s/g, "");

    // If the content contains only empty paragraphs (e.g. "<p><br></p><p><br></p>")
    if (/^(?:<(?:p)>(?:<br\s*\/?>)?<\/p>)+$/i.test(normalized)) {
      return "";
    }

    // Remove empty <p> blocks at the start
    let cleaned = html.replace(
      /^(?:\s*<p>(?:&nbsp;|\s|<br\s*\/?>)*<\/p>)+/i,
      ""
    );

    // Remove empty <p> blocks at the end
    cleaned = cleaned.replace(
      /(?:\s*<p>(?:&nbsp;|\s|<br\s*\/?>)*<\/p>)+$/i,
      ""
    );

    // Trim outer whitespace
    return cleaned.trim();
  };

  return (
    <Stack spacing={3}>
      {/* 🧾 Personal Information */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" color="primary" gutterBottom>
          Personal Information
        </Typography>

        <Stack spacing={2}>
          <TextField
            label="Full Name"
            value={data.personalInfo.fullName}
            onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
            placeholder="John Doe"
            fullWidth
          />

          <TextField
            label="Job Title"
            value={data.personalInfo.jobTitle || ""}
            onChange={(e) => updatePersonalInfo("jobTitle", e.target.value)}
            placeholder="Senior Software Engineer"
            fullWidth
          />

          <TextField
            label="Total Experience (in years)"
            type="number"
            inputProps={{ min: 0, step: 0.5 }}
            value={data.personalInfo.totalExperience || ""}
            onChange={(e) =>
              updatePersonalInfo("totalExperience", e.target.value)
            }
            placeholder="e.g. 5"
            fullWidth
          />
        </Stack>
      </Paper>

      {/* 🧠 Professional Summary */}
      <Paper sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6" color="primary">
            Professional Summary
          </Typography>

          <Button
            size="small"
            variant="contained"
            startIcon={<AutoAwesomeIcon />}
            color="primary"
            onClick={() => {
              const aiPayload = {
                jobTitle: data.personalInfo.jobTitle,
                totalExperience: data.personalInfo.totalExperience,
                skills: data.skills,
              };
              console.log("🧠 Sending to AI:", aiPayload);
              alert(
                `Submitting to AI:\n\nJob Title: ${aiPayload.jobTitle}\nExperience: ${aiPayload.totalExperience} years\nSkills: ${aiPayload.skills}`
              );
            }}
          >
            Use AI
          </Button>
        </Box>

        <RichTextEditor
          label=""
          value={data.summary}
          onChange={(value) => onChange({ ...data, summary: value })}
          placeholder="Write a brief professional summary..."
        />
      </Paper>

      {/* 💼 Work Experience */}
      <Paper sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6" color="primary">
            Work Experience
          </Typography>
          <Button
            onClick={() =>
              addItem("experience", {
                id: Date.now().toString(),
                company: "",
                position: "",
                startDate: null,
                endDate: null,
                isPresent: false,
                description: "",
                projectName: "",
                skillsUsed: [], // ✅ added
              })
            }
            size="small"
            variant="outlined"
            startIcon={<Add />}
          >
            Add
          </Button>
        </Box>

        <Stack spacing={2}>
          {data.experience.map((exp) => (
            <Paper key={exp.id} variant="outlined" sx={{ p: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
                <IconButton
                  size="small"
                  onClick={() => removeItem("experience", exp.id)}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Box>

              <Stack spacing={2}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 2,
                  }}
                >
                  <TextField
                    label="Company"
                    value={exp.company}
                    onChange={(e) =>
                      updateList(
                        "experience",
                        exp.id,
                        "company",
                        e.target.value
                      )
                    }
                    size="small"
                  />
                  <TextField
                    label="Position"
                    value={exp.position}
                    onChange={(e) =>
                      updateList(
                        "experience",
                        exp.id,
                        "position",
                        e.target.value
                      )
                    }
                    size="small"
                  />
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 2,
                  }}
                >
                  <DatePicker
                    views={["year", "month"]}
                    label="Start Date"
                    value={fromISO(exp.startDate)}
                    onChange={(newValue) =>
                      updateList(
                        "experience",
                        exp.id,
                        "startDate",
                        toISO(newValue)
                      )
                    }
                    format="MMM YYYY"
                    slotProps={{
                      textField: { size: "small", fullWidth: true },
                    }}
                  />

                  <DatePicker
                    views={["year", "month"]}
                    label="End Date"
                    value={fromISO(exp.endDate)}
                    onChange={(newValue) =>
                      updateList(
                        "experience",
                        exp.id,
                        "endDate",
                        toISO(newValue)
                      )
                    }
                    format="MMM YYYY"
                    disabled={exp.isPresent}
                    slotProps={{
                      textField: { size: "small", fullWidth: true },
                    }}
                  />
                </Box>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={exp.isPresent}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        onChange({
                          ...data,
                          experience: data.experience.map((item) =>
                            item.id === exp.id
                              ? {
                                  ...item,
                                  isPresent: checked,
                                  endDate: checked ? null : item.endDate,
                                }
                              : item
                          ),
                        });
                      }}
                    />
                  }
                  label="Currently working here"
                />

                <TextField
                  label="Project Name"
                  value={exp.projectName}
                  onChange={(e) =>
                    updateList(
                      "experience",
                      exp.id,
                      "projectName",
                      e.target.value
                    )
                  }
                  size="small"
                  fullWidth
                />

                <RichTextEditor
                  label="Description"
                  value={exp.description}
                  onChange={(value) =>
                    updateList("experience", exp.id, "description", value)
                  }
                  placeholder="Describe your roles..."
                />

                {/* ✅ New: Skills Used in this job */}
                <TextField
                  label="Skills Used"
                  value={exp.skillsInput ?? (exp.skillsUsed || []).join(", ")}
                  onChange={(e) => {
                    // Update only the local input text
                    updateList(
                      "experience",
                      exp.id,
                      "skillsInput",
                      e.target.value
                    );
                  }}
                  onBlur={(e) => {
                    // Parse & update main skills array when user leaves the field
                    const skills = e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter((s) => s);
                    updateList("experience", exp.id, "skillsUsed", skills);
                    updateList(
                      "experience",
                      exp.id,
                      "skillsInput",
                      skills.join(", ")
                    );
                  }}
                  placeholder="e.g. React, Node.js, AWS"
                  size="small"
                  fullWidth
                />
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Paper>

      {/* 🎓 Education */}
      <Paper sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6" color="primary">
            Education
          </Typography>
          <Button
            onClick={() =>
              addItem("education", {
                id: Date.now().toString(),
                institution: "",
                degree: "",
                startDate: null,
                endDate: null,
              })
            }
            size="small"
            variant="outlined"
            startIcon={<Add />}
          >
            Add
          </Button>
        </Box>

        <Stack spacing={2}>
          {data.education.map((edu) => (
            <Paper key={edu.id} variant="outlined" sx={{ p: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
                <IconButton
                  size="small"
                  onClick={() => removeItem("education", edu.id)}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Box>

              <Stack spacing={2}>
                <TextField
                  label="Institution"
                  value={edu.institution}
                  onChange={(e) =>
                    updateList(
                      "education",
                      edu.id,
                      "institution",
                      e.target.value
                    )
                  }
                  size="small"
                  fullWidth
                />
                <TextField
                  label="Degree"
                  value={edu.degree}
                  onChange={(e) =>
                    updateList("education", edu.id, "degree", e.target.value)
                  }
                  size="small"
                  fullWidth
                />

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 2,
                  }}
                >
                  <DatePicker
                    views={["year", "month"]}
                    label="Start Date"
                    value={fromISO(edu.startDate)}
                    onChange={(newValue) =>
                      updateList(
                        "education",
                        edu.id,
                        "startDate",
                        toISO(newValue)
                      )
                    }
                    format="MMM YYYY"
                    slotProps={{
                      textField: { size: "small", fullWidth: true },
                    }}
                  />

                  <DatePicker
                    views={["year", "month"]}
                    label="End Date"
                    value={fromISO(edu.endDate)}
                    onChange={(newValue) =>
                      updateList(
                        "education",
                        edu.id,
                        "endDate",
                        toISO(newValue)
                      )
                    }
                    format="MMM YYYY"
                    slotProps={{
                      textField: { size: "small", fullWidth: true },
                    }}
                  />
                </Box>
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Paper>

      {/* 🧩 Skills */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" color="primary" gutterBottom>
          Skills
        </Typography>

        <RichTextEditor
          label=""
          value={data.skills}
          onChange={(value) => onChange({ ...data, skills: value })}
          placeholder="Add your technical skills, tools, and technologies..."
        />
      </Paper>

      {/* 📜 Certifications */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" color="primary" gutterBottom>
          Certifications
        </Typography>
        <RichTextEditor
          label=""
          value={data.certifications}
          onChange={(value) => onChange({ ...data, certifications: value })}
          placeholder="List your certifications..."
        />
      </Paper>

      {/* 🏆 Achievements */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" color="primary" gutterBottom>
          Achievements
        </Typography>
        <RichTextEditor
          label=""
          value={data.achievements}
          onChange={(value) => onChange({ ...data, achievements: value })}
          placeholder="List your achievements or awards..."
        />
      </Paper>
    </Stack>
  );
};
