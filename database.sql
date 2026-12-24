
CREATE DATABASE car_service_db;

USE car_service_db;

CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL
);

INSERT INTO services (service_name, description, price)
VALUES
('Full Service', 'Complete vehicle inspection and maintenance', 15000.00),
('Oil Change', 'Engine oil and oil filter replacement', 8000.00),
('Brake Repair', 'Brake inspection and repair', 12000.00),
('Engine Repair', 'Engine diagnosis and repair', 25000.00),
('AC Repair', 'Vehicle air conditioning service', 10000.00),
('Vehicle Wash', 'Complete exterior and interior cleaning', 3000.00);

CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    vehicle_model VARCHAR(100) NOT NULL,
    registration_number VARCHAR(30) NOT NULL,
    service_id INT NOT NULL,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    message TEXT,
    status VARCHAR(20) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (service_id) REFERENCES services(id)
);
