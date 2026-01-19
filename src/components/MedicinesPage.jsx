import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import apiClient from "../services/api";
import verificationService from "../services/verificationService";
import medicineApi from "../services/medicineApi";
import categoriesApi from "../services/categoriesApi";
import "./MedicinesPage.scss";
import AddByData from "../components/AddByData";
import Modal from "../components/Modal";
import OpenMedicinesCard from "../components/OpenMedicinesCard";
import VerificationModal from "../components/VerificationModal";

// Temporary helper function until we fix the API integration
const getDaysWord = (number) => {
  const n = Math.abs(number);

  const lastTwoDigits = n % 100;

  const lastDigit = n % 10;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return "днів";
  }

  if (lastDigit === 1) {
    return "день";
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return "дні";
  }

  return "днів";
};

 

const MedicinesPage = () => {
  const { token, isAuthenticated, loading: authLoading, user, updateUser } = useAuth();
  const { showNotification } = useNotification();
  const [medicines, setMedicines] = useState([]);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  
  // Verify user is authenticated when component mounts
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      // Show notification if user tries to access medicines page without authentication
      showNotification('Для доступу до сторінки ліків потрібна авторизація', 'error');
    }
  }, [isAuthenticated, authLoading, showNotification]);
  
  const [medicinesLoading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Всі");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [medToDelete, setMedToDelete] = useState(null);
  
  const [isMedicinesCardModalOpen, setIsMedicinesCardModalOpen] =
    useState(false);
  const [activeMedicinesCard, setMedicinesCard] = useState(null);
  const [categories, setCategories] = useState(["Всі"]);

  // Load categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const drugCategories = await categoriesApi.getAllDrugCategories();
        const categoryNames = drugCategories.map(cat => cat.type);
        setCategories(["Всі", ...categoryNames]);
      } catch (error) {
        console.error('Error fetching categories:', error);
        // Set default categories as fallback
        setCategories([
          "Всі",
          "Таблетки",
          "Сиропи", 
          "Капсули",
          "Креми/Мазі",
          "Ін'єкції"
        ]);
      }
    };
    
    fetchCategories();
  }, []);

  // Load medicines from API
  useEffect(() => {
    // Clear existing medicines and fetch fresh data when auth state changes
    setMedicines([]);
    // Also clear any active medicine card when auth changes
    setMedicinesCard(null);
    setIsMedicinesCardModalOpen(false);

    if (isAuthenticated && token) {
      fetchMedicines();
    } else if (!authLoading && !isAuthenticated) {
      // Show notification if user tries to access medicines page without authentication
      showNotification('Для доступу до сторінки ліків потрібна авторизація', 'error');
    }
  }, [isAuthenticated, token, authLoading, user?.id]); // Removed showNotification to prevent unnecessary re-renders

  // Close any modals and clear sensitive data when authentication changes
  useEffect(() => {
    if (!isAuthenticated && (isMedicinesCardModalOpen || isAddModalOpen || isModalOpen)) {
      setIsMedicinesCardModalOpen(false);
      setIsAddModalOpen(false);
      setIsModalOpen(false);
      setMedicinesCard(null);
    }
  }, [isAuthenticated]);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const data = await medicineApi.getAllMedicines();
      // Convert API response to match our frontend format
      const formattedMedicines = data.map(med => ({
        id: med.id,
        name: med.name,
        type: med.category_drugs?.type || med.category?.name || 'Невідомо', // Using category_drugs relation
        status: calculateStatusForApi(med.expired_at).status,
        date: calculateStatusForApi(med.expired_at).text,
        comment: med.comment,
        price: med.price,
        amount: med.amount,
      }));
      setMedicines(formattedMedicines);
    } catch (error) {
      console.error('Error fetching medicines:', error);
      // If unauthorized, redirect to login or show message
      if (error.response?.status === 401) {
        console.log("Authentication required - redirect to login");
        // In a real implementation, you might use navigate hook here
      } else if (error.response?.status === 429) {
        console.error("Rate limit exceeded when fetching medicines");
        showNotification('Занадто багато запитів. Будь ласка, спробуйте ще раз пізніше.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper function to calculate status from API expiry date
  const calculateStatusForApi = (expiryDateString) => {
    if (!expiryDateString) {
      return {
        status: "unknown",
        text: "Дата не вказана"
      };
    }
    
    const today = new Date();
    const expDate = new Date(expiryDateString);

    today.setHours(0, 0, 0, 0);
    expDate.setHours(0, 0, 0, 0);

    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const daysWord = getDaysWord(diffDays);

    if (diffDays < 0) {
      const daysPast = Math.abs(diffDays);
      const pastDaysWord = getDaysWord(daysPast);
      return {
        status: "expired",
        text: `Прострочено: ${daysPast} ${pastDaysWord} назад`,
      };
    } else if (diffDays <= 15) {
      return {
        status: "warning",
        text: `Залишилось: ${diffDays} ${daysWord}`,
      };
    } else {
      return {
        status: "ok",
        text: `Залишилось: ${diffDays} ${daysWord}`,
      };
    }
  };




  // -----------------------------------------------------

  const calculateStatus = (expiryDateString) => {
    const today = new Date();
    const expDate = new Date(expiryDateString);

    today.setHours(0, 0, 0, 0);
    expDate.setHours(0, 0, 0, 0);

    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const daysWord = getDaysWord(diffDays);

    if (diffDays < 0) {
      const daysPast = Math.abs(diffDays);
      const pastDaysWord = getDaysWord(daysPast);
      return {
        status: "expired",
        text: `Прострочено: ${daysPast} ${pastDaysWord} назад`,
      };
    } else if (diffDays <= 15) {
      return {
        status: "warning",
        text: `Залишилось: ${diffDays} ${daysWord}`,
      };
    } else {
      return {
        status: "ok",
        text: `Залишилось: ${diffDays} ${daysWord}`,
      };
    }
  };
  // --------------------------------------

  const handleDeleteClick = (id) => {
    setMedToDelete(id);
    setIsModalOpen(true);
  };


  const confirmDelete = async () => {
    try {
      await medicineApi.deleteMedicine(medToDelete);
      // Update local state after successful deletion
      setMedicines(medicines.filter((med) => med.id !== medToDelete));

      // Show success notification
      showNotification('Медикамент успішно видалено!', 'success');
    } catch (error) {
      console.error('Error deleting medicine:', error);

      // Handle different error status codes for deletion
      if (error.response) {
        const status = error.response.status;
        switch(status) {
          case 400:
            showNotification(`Помилка видалення ліків (400): Неправильний запит`, 'error');
            break;
          case 401:
            showNotification(`Помилка видалення ліків (401): Неавторизований доступ`, 'error');
            break;
          case 403:
            showNotification(`Помилка видалення ліків (403): Доступ заборонений`, 'error');
            break;
          case 404:
            showNotification(`Помилка видалення ліків (404): Медикамент не знайдено`, 'error');
            break;
          case 409:
            showNotification(`Помилка видалення ліків (409): Конфлікт даних`, 'error');
            break;
          case 429:
            showNotification(`Помилка видалення ліків (429): Забагато запитів`, 'error');
            break;
          default:
            showNotification(`Помилка видалення ліків (${status}): Помилка сервера`, 'error');
        }
      } else {
        showNotification('Помилка мережі при видаленні медикаменту', 'error');
      }
    } finally {
      setIsModalOpen(false);
      setMedToDelete(null);
    }
  };

  const handleCardClick = (med) => {
    // Verify user is authenticated before showing card
    if (!isAuthenticated) {
      showNotification('Для перегляду деталей ліків потрібна авторизація', 'error');
      return;
    }
    setMedicinesCard(med);
    setIsMedicinesCardModalOpen(true);
  };

  const filteredMedicines =
    activeCategory === "Всі"
      ? medicines
      : medicines.filter((med) => med.type === activeCategory);

  const handleAddMedicine = async (newMed) => {
    try {
      // Format the new medicine data for API
      const medicineData = {
        name: newMed.name,
        comment: newMed.comment,
        expired_at: newMed.date, // Assuming this is the expiry date
        aid_id: 1, // This should come from selected aid kit
        category_type: newMed.type || newMed.category_type, // Pass the selected type to API for lookup
        price: newMed.price || 0,
        amount: newMed.amount || 1,
      };

      const result = await medicineApi.createMedicine(medicineData);

      // The parent component will handle refreshing the medicine list
      // after successful addition via the onAddSuccess callback
    } catch (error) {
      console.error('Error adding medicine:', error);
      // Optionally show error to user
    }

    setIsAddModalOpen(false);
  };

  // Function to check user verification status and update context if needed
  const checkUserVerification = async () => {
    if (isAuthenticated) {
      try {
        const token = localStorage.getItem('access_token');
        const verificationResult = await verificationService.checkVerificationStatus(token);

        if (verificationResult.success && verificationResult.data) {
          const userData = verificationResult.data;

          // Update the user context if verification status has changed
          if (userData && userData.is_verified !== user?.is_verified) {
            if (updateUser) {
              updateUser(userData);
              // Also update localStorage to ensure consistency
              localStorage.setItem('user_data', JSON.stringify(userData));
            }
          }

          return userData?.is_verified ?? false;
        }

        return false;
      } catch (error) {
        console.error('Error fetching user data:', error);
        // For any error, return false as a safe default
        return false;
      }
    }
    return false;
  };

  return (
    <div className="medicines-page padings">
      <div className="wrapper">
        <div className="medicines-container">
          <h1 className="medicines-title">Мої ліки</h1>
          <Link to="/" className="medicines-container__button">
            На головну
          </Link>
        </div>

        <div className="controls-container">
          <div className="filters-bar">
            {categories.map((cat, index) => (
              <button
                key={index}
                onClick={() => setActiveCategory(cat)}
                className={`filter-btn ${
                  cat === activeCategory ? "active" : ""
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="action-buttons">
            <button
              onClick={async () => {
                // Check verification status and update context if needed
                const isVerified = await checkUserVerification();

                if (!isVerified) {
                  setShowVerificationModal(true);
                } else {
                  setIsAddModalOpen(true);
                }
              }}
              className="add-btn data-btn"
            >
              Додати через дані
            </button>
            {/* <button className="add-btn qr-btn">Відсканувати QR-код</button> */}
          </div>
        </div>

        <div className="medicines-grid">
          {filteredMedicines.map((med) => (
            <div
              key={med.id}
              className={`medicine-card ${med.status}`}
              onClick={() => handleCardClick(med)}
            >
              <div className="card-header">
                <div className="card-info">
                  <h3>{med.name}</h3>
                  <p className="medicine-category">{med.type}</p>
                </div>
                <div className="card-actions">
                  <button
                    className="delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(med.id);
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
              <div className="card-footer">
                <span>{med.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="delete-confirmation">
          <h2>Видалити цей засіб?</h2>
          <p>Ви впевнені, що хочете прибрати ці ліки з аптечки?</p>
          <div className="modal-actions">
            {/* <button
              className="btn-cancel"
              onClick={() => setIsModalOpen(false)}
            >
              Скасувати
            </button> */}
            <button className="btn-confirm" onClick={confirmDelete}>
              Видалити
            </button>
          </div>
        </div>
      </Modal>
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <AddByData
          onAddSuccess={() => fetchMedicines()}  // Refresh medicines list after successful addition
          onClose={() => setIsAddModalOpen(false)}
        />
      </Modal>
      <Modal
        isOpen={isMedicinesCardModalOpen}
        onClose={() => setIsMedicinesCardModalOpen(false)}
      >
        <OpenMedicinesCard medicine={activeMedicinesCard} />
      </Modal>
      
      <VerificationModal 
        isOpen={showVerificationModal} 
        onClose={() => setShowVerificationModal(false)} 
      />
    </div>
  );
};

export default MedicinesPage;
