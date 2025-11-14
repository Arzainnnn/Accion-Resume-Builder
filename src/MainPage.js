import { useState, useEffect } from "react";
import {
  Box,
  Button,
  Container,
  AppBar,
  Toolbar,
  Typography,
  Grid,
} from "@mui/material";
import { Download } from "@mui/icons-material";
import { ResumePreview, ResumeForm } from "./components";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { useSnackbar } from "notistack";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";

// 🧩 Initial resume structure
const initialData = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    linkedin: "",
    location: "",
    jobTitle: "",
    totalExperience: "",
  },
  summary: "",
  experience: [],
  education: [],
  skills: "",
  certifications: "",
  achievements: "",
};

export default function MainPage() {
  const [resumeData, setResumeData] = useState(initialData);
  const [isDownloading, setIsDownloading] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  // 🧠 Load + persist data in localStorage
  useEffect(() => {
    const saved = localStorage.getItem("resumeData");
    if (saved) setResumeData(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("resumeData", JSON.stringify(resumeData));
  }, [resumeData]);

  // 📄 PDF Generator
  const downloadPDF = async () => {
    setIsDownloading(true);
    const element = document.getElementById("resume-preview");
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2, // keep a lower scale for better performance & clarity balance
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      // A4 page dimensions in mm
      const pageWidth = 210;
      const pageHeight = 297;

      // Scale the image proportionally to fit the page width
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add remaining pages
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Save file
      const fileName = `${
        resumeData.personalInfo.fullName?.replace(/\s+/g, "_") || "Resume"
      }.pdf`;
      pdf.save(fileName);

      enqueueSnackbar("✅ Resume downloaded successfully!", {
        variant: "success",
      });
    } catch (error) {
      console.error("PDF generation failed:", error);
      enqueueSnackbar("❌ Failed to download resume. Try again.", {
        variant: "error",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* 🔹 Header */}
      <AppBar position="sticky" color="inherit" elevation={1}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <img
              src="/Accion-Labs-Color.png"
              height={50}
              width={50}
              alt="Logo"
            />
            <Box>
              <Typography variant="h6" fontWeight="bold">
                Accion Resume Builder
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Create professional resumes instantly
              </Typography>
            </Box>
          </Box>

          <Button
            onClick={downloadPDF}
            variant="contained"
            disabled={isDownloading}
            startIcon={<Download />}
          >
            {isDownloading ? "Generating..." : "Download PDF"}
          </Button>
        </Toolbar>
      </AppBar>

      {/* 🔹 Main Content */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* Form Section */}
          <Grid item size={{ xs: 12, md: 6 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Fill Your Details
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Enter your information to see the live preview
            </Typography>
            <LocalizationProvider dateAdapter={AdapterMoment}>
              <ResumeForm data={resumeData} onChange={setResumeData} />
            </LocalizationProvider>
          </Grid>

          {/* Preview Section */}
          <Grid item size={{ xs: 12, md: 6 }}>
            <Box
              sx={{
                position: { lg: "sticky" },
                top: 88,
                height: "fit-content",
              }}
            >
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Live Preview
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Your resume updates in real-time
              </Typography>
              <ResumePreview isDownloading={isDownloading} data={resumeData} />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
