import React from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Functional from "./components/Functional";
import Testimonials from "./components/Testimonials";
import Footer from "./components/Footer";
import MedicinesPage from "./components/MedicinesPage";
import VerifyAccount from "./components/VerifyAccount";
import ProtectedRoute from "./components/ProtectedRoute";
import VerifiedUserRoute from "./components/VerifiedUserRoute";
import DounloadApp from "./components/DounloadApp";
import Questions from "./components/Questions"
import ResetPasswordPage from "./components/ResetPasswordPage";
import NotFound from "./components/NotFound";
import "./App.scss";

function App() {
  return (
    <div className="app-container">
      <Header />
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <div className="light__bg">
                  <div className="wrapper">
                    <Hero />
                  </div>
                </div>

                <Functional />

                <div className="wrapper">
                  <Testimonials />
                </div>
                <div className="wrapper">
                  <DounloadApp />
                </div>
                <div className="wrapper">
                  <Questions />
                </div>
              </>
            }
          />

          <Route path="/medicines" element={
            <VerifiedUserRoute>
              <MedicinesPage />
            </VerifiedUserRoute>
          } />
          <Route path="/verify" element={<VerifyAccount />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <div className="footer__bg">
        <div className="wrapper">
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default App;
