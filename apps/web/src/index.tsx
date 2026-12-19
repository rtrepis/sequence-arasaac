import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import App from "./App";
import AppBootstrap from "./app/providers/AppBootstrap";
import reportWebVitals from "./reportWebVitals";
import { initPostHog } from "@shared/analytics/posthog";
import "./index.css";
import CssBaseline from "@mui/material/CssBaseline";
import ThemeWrapper from "./app/providers/ThemeWrapper";
import { BrowserRouter } from "react-router-dom";
import {
  FeedbackProvider,
  FeedbackSnackbar,
  FeedbackProgress,
  FeedbackBackdrop,
} from "./context/FeedbackContext";

initPostHog();

const container = document.getElementById("root")!;
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeWrapper>
        <CssBaseline enable-color-scheme />
        <FeedbackProvider>
          <AppBootstrap>
            <BrowserRouter
              future={{ v7_relativeSplatPath: true, v7_startTransition: false }}
            >
              <App />
            </BrowserRouter>
            <FeedbackSnackbar />
            <FeedbackBackdrop />
          </AppBootstrap>
        </FeedbackProvider>
      </ThemeWrapper>
    </Provider>
  </React.StrictMode>,
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
