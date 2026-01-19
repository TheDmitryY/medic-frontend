import React, { useState, useEffect } from "react"; 
import { useAuth } from "../context/AuthContext"; 
import { useNotification } from "../context/NotificationContext"; 
import apiClient from "../services/api";
import medicineApi from "../services/medicineApi";
import "./AddByData.scss";
import categoriesApi from "../services/categoriesApi";

const AddByData = ({ onClose, onAddSuccess }) => {
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [comment, setComment] = useState("");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("1");

  const [extraInfo, setExtraInfo] = useState(null);
  const [drugCategories, setDrugCategories] = useState([]);
  const [mainCategories, setMainCategories] = useState([]);
  const [selectedMainCategory, setSelectedMainCategory] = useState(""); // State for main category

  const { showNotification } = useNotification();
  const auth = useAuth();

  // Load drug categories from API on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const drugCats = await categoriesApi.getAllDrugCategories();
        setDrugCategories(drugCats);
        
        // Also fetch main categories
        const mainCats = await categoriesApi.getAllCategories();
        setMainCategories(mainCats);
      } catch (error) {
        console.error('Error fetching categories:', error);
        // Set default categories as fallback
        setDrugCategories([
          { id: 1, type: "Таблетки" },
          { id: 2, type: "Сиропи" },
          { id: 3, type: "Капсули" },
          { id: 4, type: "Креми/Мазі" },
          { id: 5, type: "Ін'єкції" }
        ]);
        
        // Set empty fallback for main categories
        setMainCategories([]);
      }
    };

    fetchCategories();
  }, []); 

  const handleNameChange = (e) => {
    setName(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !type || !date) {
      showNotification("Будь ласка, заповніть всі обов'язкові поля", 'warning');
      return;
    }

    try {
      console.log('Selected type:', type);
      console.log('Selected main category:', selectedMainCategory);
      
      // Get the category ID first
      const categoryId = await medicineApi.getCategoryIdByName(type);
      console.log('Category ID:', categoryId);
      
      // First try to get the aid_id from localStorage
      let aidId = localStorage.getItem('default_aid_id');
      console.log('Aid ID from storage:', aidId);
      
      // If not found in localStorage, fetch from API directly
      if (!aidId) {
        try {
          // Check if user is authenticated first
          if (!auth || !auth.token) {
            showNotification('Будь ласка, увійдіть до системи перед тим як додавати медикаменти', 'error');
            return;
          }
          
          // Fetch user's aids from API
          const aidsResponse = await apiClient.get('/aids/', {
            headers: {
              'Authorization': `Bearer ${auth.token}`  // Use the auth token from context
            }
          });
          
          if (aidsResponse.data && Array.isArray(aidsResponse.data) && aidsResponse.data.length > 0) {
            // Look for "Me aid" first
            const defaultAid = aidsResponse.data.find(aid => aid.name === "Me aid");
            if (defaultAid) {
              aidId = defaultAid.id;
            } else {
              // Use the first aid if "Me aid" doesn't exist
              aidId = aidsResponse.data[0].id;
            }

            // Store the found aid_id for future use
            localStorage.setItem('default_aid_id', aidId);
          } else {
            // If no aids exist, this means something went wrong during login
            showNotification('Не знайдено доступних аптечок. Будь ласка, перезайдіть у систему.', 'error');
            return;
          }
        } catch (fetchError) {
          console.error('Error fetching aids:', fetchError);
          showNotification('Помилка отримання даних аптечки. Будь ласка, перезайдіть у систему.', 'error');
          return;
        }
      }
      
      // Format the new medicine data for API
      const medicineData = {
        name: name,
        comment: comment,
        expired_at: date, // The expiry date
        category_drugs_id: parseInt(categoryId), // Ensure it's an integer
        category_id: selectedMainCategory ? parseInt(selectedMainCategory) : 1, // Use selected main category or default to 1
        aid_id: parseInt(aidId), // Use the user's aid_id
        price: parseFloat(price) || 0, // Convert to number or use default
        amount: parseInt(amount) || 1, // Convert to number or use default
      };

      // Call the API to create the medicine
      console.log('Sending medicine data to API:', medicineData);
      
      // Use direct API call to ensure proper auth token handling
      const response = await apiClient.post('/drugs/', medicineData);
      console.log('API response:', response.data);
      
      // Success notification for drug creation
      showNotification(`Медикамент "${name}" успішно додано!`, 'success');
      
      // Reset form
      setName("");
      setType("");
      setDate("");
      setComment("");
      setPrice("");
      setAmount("1");
      setSelectedMainCategory("");
      
      // Notify parent component of successful addition first
      if (onAddSuccess) {
        onAddSuccess();
      }
      
      // Close the modal on success
      if (onClose) {
        onClose();
      }
      
    } catch (error) {
      console.error('Error adding medicine:', error);
      console.error('Full error details:', error);
      console.error('Error response?', error.response);
      
      // Handle different error status codes
      if (error.response) {
        const status = error.response.status;
        switch(status) {
          case 400:
            showNotification(`Помилка створення ліків (400): Неправильні дані`, 'error');
            break;
          case 401:
            showNotification(`Помилка створення ліків (401): Неавторизований доступ`, 'error');
            break;
          case 403:
            showNotification(`Помилка створення ліків (403): Доступ заборонений`, 'error');
            break;
          case 404:
            showNotification(`Помилка створення ліків (404): Ресурс не знайдено`, 'error');
            break;
          case 409:
            showNotification(`Помилка створення ліків (409): Конфлікт даних`, 'error');
            break;
          case 429:
            showNotification(`Помилка створення ліків (429): Забагато запитів`, 'error');
            break;
          default:
            showNotification(`Помилка створення ліків (${status}): Помилка сервера`, 'error');
        }
      } else {
        showNotification('Помилка мережі при додаванні медикаменту: ' + error.message, 'error');
      }
      if (error.response) {
        console.error('Error status:', error.response.status);
      }
    }
  };

  return (
    <div className="add-form">
      <h2>Додати ліки через дані</h2>
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <input
            type="text"
            placeholder="Назва ліків "
            value={name}
            onChange={handleNameChange}
            name="medicineName"
            autoComplete="off"
          />
        </div>

     

        <div className="input-group">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
            className="custom-select"
          >
            <option value="" disabled>Оберіть тип</option>
            {drugCategories.map(category => (
              <option key={category.id} value={category.type}>
                {category.type}
              </option>
            ))}
          </select>
        </div>
        
        {/* Main Category Field */}
        <div className="input-group">
          <select
            value={selectedMainCategory}
            onChange={(e) => setSelectedMainCategory(e.target.value)}
            className="custom-select"
          >
            <option value="">Оберіть категорію</option>
            {mainCategories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="date-input"
        />
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Вартість (₴)"
          min="0"
          step="0.01"
        />
        
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Кількість"
          min="1"
        />
        
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="comment-textarea"
          placeholder="Коментар"
        />

        <div className="form-btn">
          <button type="submit">Додати</button>
        </div>
      </form>
    </div>
  );
};

export default AddByData;
