import { Box, Typography, Chip, Paper } from "@mui/material";
import moment from "moment";

function capitalize(str) {
  if (typeof str !== "string" || str.length === 0) {
    return str; // Handle empty or non-string inputs
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const formatDateRange = (startDate, endDate, isPresent) => {
  if (!startDate) return "";
  const start = moment(startDate).format("MMM YYYY"); // e.g., May 2025
  if (isPresent) return `${start} - Present`;
  if (!endDate) return start;
  const end = moment(endDate).format("MMM YYYY");
  return `${start} - ${end}`;
};

// 🧩 Reusable Section Wrapper
const Section = ({ title, children }) => (
  <Box sx={{ mb: 3 }}>
    <Typography
      variant="h6"
      fontWeight={600}
      color="primary"
      // sx={{ mb: 1.5, pb: 0.5 }}
    >
      {title}
    </Typography>
    <Box sx={{ px: 1 }}>{children}</Box>
  </Box>
);

// 🧩 Skill Chips
const SkillList = ({ skills, bubbleColor = "secondary.light" }) =>
  skills?.length > 0 ? (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, px: 1, mt: 1 }}>
      {skills.map((skill, i) => (
        <Chip key={i} label={skill} color={bubbleColor} />
      ))}
    </Box>
  ) : null;

// 🧩 Timeline Item (Experience / Education)
const TimelineItem = ({
  title,
  subtitle,
  date,
  project,
  description,
  skillsUsed = [],
  skillsInput = "",
  bubbleColor = "primary",
}) => {
  const displaySkills =
    skillsInput && skillsInput.trim()
      ? skillsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : skillsUsed;

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
        <Box>
          <Typography variant="body1" fontWeight={600}>
            {capitalize(title)}
          </Typography>
          {subtitle && (
            <Typography variant="subtitle2" color="primary">
              {capitalize(subtitle)}
            </Typography>
          )}
        </Box>
        {date && (
          <Typography variant="subtitle2" color="text.secondary">
            {date}
          </Typography>
        )}
      </Box>

      {project && (
        <Typography
          variant="subtitle1"
          color="primary"
          sx={{ fontWeight: 600 }}
        >
          Project: {project}
        </Typography>
      )}

      {description && description !== "<p><br></p>" && (
        <Box
          sx={{
            mt: 0.5,
            lineHeight: 1.6,
            typography: "subtitle2",
            "& ul": { pl: 3, mb: 1 },
            "& li": { mb: 0.5 },
          }}
          component="div"
          dangerouslySetInnerHTML={{ __html: description }}
        />
      )}

      <SkillList skills={displaySkills} bubbleColor={bubbleColor} />
    </Box>
  );
};

const RichTextSection = ({ html }) => {
  return (
    <Typography
      component="p"
      variant="subtitle2"
      sx={{
        lineHeight: 1.6,

        // UL + OL Fix
        "& ul, & ol": {
          pl: 3,
          listStylePosition: "outside",
        },

        // UL bullets restored
        "& ul": {
          listStyleType: "disc",
        },

        // OL numbers restored
        "& ol": {
          listStyleType: "decimal",
        },

        // Ensure <li> becomes list item again
        "& li": {
          display: "list-item",
        },

        // Optional: make markers colored
        // "& li::marker": { color: "#1976d2" },
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

// 🧩 Main Resume Preview
export const ResumePreview = ({ data, isDownloading }) => {
  console.log("🚀 ~ ResumePreview ~ data:", data);
  return (
    <Box
      id="resume-preview"
      className="pdf-content"
      sx={{
        p: 3,
        mx: "auto",
        bgcolor: "white",
        minHeight: isDownloading ? "auto" : "680px",
        boxShadow: 3, // ⭐ Equivalent to Paper elevation={3}
        borderRadius: 2, // optional for clean look
      }}
    >
      {/* Header with Logo */}
      <Box sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box
          sx={{
            width: 200,
            height: 50,
            borderRadius: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            alt="Accion Labs Logo"
            src="./Accion Labs Logo_Colour.png"
            style={{ maxWidth: "100%", height: "auto" }}
          />
        </Box>
      </Box>

      {/* Name */}
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        {capitalize(data.personalInfo.fullName) || ""}
      </Typography>

      {/* Summary */}
      {data.summary && data.summary !== "<p><br></p>" && (
        <Box className="section">
          <Section title="Professional Summary">
            <RichTextSection html={data.summary} />
          </Section>
        </Box>
      )}

      {/* Work Experience */}
      {data.experience?.length > 0 && (
        <Box className="section">
          <Section title="Work Experience">
            {data.experience.map((exp) => (
              <TimelineItem
                key={exp.id}
                bubbleColor="primary"
                title={exp.position}
                subtitle={exp.company}
                project={exp.projectName}
                skillsUsed={exp.skillsUsed}
                description={exp.description}
                skillsInput={exp.skillsInput}
                date={formatDateRange(
                  exp.startDate,
                  exp.endDate,
                  exp.isPresent
                )}
              />
            ))}
          </Section>
        </Box>
      )}

      {/* Global Skills */}
      {data.skills && data.skills !== "<p><br></p>" && (
        <Box className="section">
          <Section title="Skills">
            <RichTextSection html={data.skills} />
          </Section>
        </Box>
      )}

      {/* Education */}
      {data.education?.length > 0 && (
        <Box className="section">
          <Section title="Education">
            {data.education.map((edu) => (
              <TimelineItem
                key={edu.id}
                title={edu.degree}
                subtitle={edu.institution}
                date={formatDateRange(
                  edu.startDate,
                  edu.endDate,
                  edu.isPresent
                )}
              />
            ))}
          </Section>
        </Box>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications !== "<p><br></p>" && (
        <Box className="section">
          <Section title="Certifications">
            <RichTextSection html={data.certifications} />
          </Section>
        </Box>
      )}

      {/* Achievements */}
      {data.achievements && data.achievements !== "<p><br></p>" && (
        <Box className="section">
          <Section title="Achievements">
            <RichTextSection html={data.achievements} />
          </Section>
        </Box>
      )}
    </Box>
  );
};
