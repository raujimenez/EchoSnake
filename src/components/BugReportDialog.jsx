import React, { useState } from "react";
import {
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Snackbar,
  Alert as MuiAlert
} from "@mui/material";

function Alert(props) {
  return <MuiAlert elevation={12} variant="filled" {...props} />;
}

export default function BugReportDialog({ open, onClose }) {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleOnClose = () => onClose(false);

  const handleSubmit = () => {
    onClose(false);
    setSubmitted(true);
    setText("");
  };

  const handleAlertClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSubmitted(false);
  };

  return (
    <div>
      <Dialog
        fullWidth
        maxWidth="xs"
        onClose={handleOnClose}
        aria-labelledby="bug-report-dialog-title"
        open={open}
      >
        <DialogTitle id="bug-report-dialog-title">Describe the bug</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus={open}
            fullWidth
            multiline
            minRows={3}
            maxRows={6}
            margin="dense"
            placeholder="What happened? Include steps to reproduce if possible."
            value={text}
            onChange={event => setText(event.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleOnClose} variant="outlined" color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={submitted} autoHideDuration={3000} onClose={handleAlertClose}>
        <Alert onClose={handleAlertClose} severity="success">
          Bug Report Sent, Thanks
        </Alert>
      </Snackbar>
    </div>
  );
}
