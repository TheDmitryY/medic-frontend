import React from 'react';
import { Link } from 'react-router-dom';
import './NotFound.scss';

const NotFound = () => {
  return (
    <div className="not-found-page light__bg">
      <div className="wrapper">
        <div className="not-found-content">
          <div className="not-found-text">
            <h1 className="not-found-title">404</h1>
            <h2 className="not-found-subtitle">Сторінку не знайдено</h2>
            <p className="not-found-description">
              Вибачте, але сторінка, яку ви шукаєте, не існує або була переміщена.
            </p>
            <Link to="/" className="not-found-button">
              Повернутися на головну
            </Link>
          </div>
          <div className="not-found-image">
            <div className="not-found-icon">🔍</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;