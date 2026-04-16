import { useState, useEffect } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Alert, { AlertColor } from "@mui/material/Alert";

// Import Roboto font
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
  },
});

function App(): JSX.Element {
  const [isConnected, setIsConnected] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    "Connecting to Python backend..."
  );
  const [statusSeverity, setStatusSeverity] = useState<AlertColor>("info");

  useEffect(() => {
    // If we're already connected, don't do anything.
    if (isConnected) return;

    // This function will attempt to connect to the backend.
    const checkConnection = async (): Promise<void> => {
      try {
        const response = await window.api.pingPython();
        if (response === "pong") {
          // If successful, update the state and stop polling.
          setIsConnected(true);
          setStatusMessage("Successfully connected to Python backend.");
          setStatusSeverity("success");
        } else {
          // If the backend returns an unexpected response, keep polling.
          setStatusMessage("Backend not ready. Retrying...");
          setStatusSeverity("warning");
        }
      } catch (error) {
        // If the fetch fails, keep polling.
        setStatusMessage("Could not connect to Python backend. Retrying...");
        setStatusSeverity("error");
      }
    };

    // Check the connection immediately when the component mounts.
    checkConnection();

    // Set up an interval to keep checking every 2 seconds.
    const intervalId = setInterval(checkConnection, 2000);

    // This is a cleanup function that React will run when the component
    // unmounts or if the dependency array changes.
    return () => clearInterval(intervalId);
  }, [isConnected]); // The effect depends on `isConnected` to stop polling.

  const handleManualPing = async (): Promise<void> => {
    setStatusMessage("Pinging backend...");
    setStatusSeverity("info");
    try {
      const response = await window.api.pingPython();
      if (response === "pong") {
        setStatusMessage(
          `Manual ping successful! Backend responded: ${response}`
        );
        setStatusSeverity("success");
      } else {
        throw new Error("Backend responded with an error.");
      }
    } catch (error) {
      console.error(error);
      setStatusMessage("Error: Manual ping failed.");
      setStatusSeverity("error");
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            gap: 4,
          }}
        >
          <Typography variant="h4" component="h1">
            React + Python Desktop App
          </Typography>
          <Button
            variant="contained"
            onClick={handleManualPing}
            disabled={!isConnected}
          >
            Ping Python Backend
          </Button>
          {statusMessage && (
            <Alert
              severity={statusSeverity}
              sx={{ mt: 2, width: "100%", maxWidth: 500 }}
            >
              {statusMessage}
            </Alert>
          )}
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
