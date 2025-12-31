-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 16, 2025 at 05:17 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `vehicle_service_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `appointment_request`
--

CREATE TABLE `appointment_request` (
  `appointment_id` int(11) NOT NULL,
  `customer_name` varchar(45) NOT NULL,
  `customer_mobile` varchar(12) NOT NULL,
  `vehicle_nb` varchar(10) NOT NULL,
  `vehicle_type` varchar(45) DEFAULT NULL,
  `appointment_req_date` date NOT NULL,
  `appointment_req_time` time DEFAULT NULL,
  `appointment_description` tinytext DEFAULT NULL,
  `appointment_status` enum('Pending','Approved','Rejected','Completed') NOT NULL DEFAULT 'Pending',
  `appointment_req_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `appointment_request`
--

INSERT INTO `appointment_request` (`appointment_id`, `customer_name`, `customer_mobile`, `vehicle_nb`, `vehicle_type`, `appointment_req_date`, `appointment_req_time`, `appointment_description`, `appointment_status`, `appointment_req_at`) VALUES
(1, 'Hansani', '078564567', 'ABC1234', 'Toyota vezel', '2025-11-09', '12:02:00', 'For oil change service', 'Approved', '2025-11-09 05:55:31');

-- --------------------------------------------------------

--
-- Table structure for table `appointment_request_has_service_type`
--

CREATE TABLE `appointment_request_has_service_type` (
  `appointment_request_has_service_type_id` int(11) NOT NULL,
  `appointment_request_appointment_id` int(11) NOT NULL,
  `service_type_ser_type_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `appointment_request_has_service_type`
--

INSERT INTO `appointment_request_has_service_type` (`appointment_request_has_service_type_id`, `appointment_request_appointment_id`, `service_type_ser_type_id`) VALUES
(1, 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `audit`
--

CREATE TABLE `audit` (
  `audit_id` int(11) NOT NULL,
  `audit_action_type` enum('ADD','UPDATE','DELETE','DEACTIVE','ACTIVE','CANCEL') NOT NULL,
  `audit_table_name` varchar(45) NOT NULL,
  `audit_record_id` tinytext NOT NULL,
  `audit_old_value` text DEFAULT NULL,
  `audit_new_value` text DEFAULT NULL,
  `audit_changed_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `audit_ip_address` varchar(45) DEFAULT NULL,
  `user_user_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `audit`
--

INSERT INTO `audit` (`audit_id`, `audit_action_type`, `audit_table_name`, `audit_record_id`, `audit_old_value`, `audit_new_value`, `audit_changed_date`, `audit_ip_address`, `user_user_id`) VALUES
(1, 'ADD', 'company', 'Company ID: 1', 'NULL', '{\"company_name\":\"Toyota\",\"company_type_company_type_id\":1,\"status_status_id\":1}', '2025-11-09 04:05:00', '::1', 1),
(2, 'ADD', 'Model', '1', 'NULL', 'Model Name: Engine Oil, Company ID: 1, Model Number: 001, Model Image: , Model Description: test', '2025-11-09 04:05:25', '::1', 1),
(3, 'UPDATE', 'model', '1', '{\"model_name\":\"Engine Oil\"}', '{\"model_name\":\"Engine Oils\"}', '2025-11-09 04:05:40', '::1', 1),
(4, 'UPDATE', 'model', '1', '{\"model_name\":\"Engine Oils\"}', '{\"model_name\":\"Engine Oil\"}', '2025-11-09 04:05:46', '::1', 1),
(5, 'ADD', 'company', 'Company ID: 2', 'NULL', '{\"company_name\":\"Honda\",\"company_type_company_type_id\":1,\"status_status_id\":1}', '2025-11-09 04:06:04', '::1', 1),
(6, 'ADD', 'Model', '2', 'NULL', 'Model Name: Brake fluid, Company ID: 2, Model Number: 002, Model Image: , Model Description: test', '2025-11-09 04:06:34', '::1', 1),
(7, 'ADD', 'Model', '3', 'NULL', 'Model Name: Power Steering Fluid, Company ID: 1, Model Number: 003, Model Image: , Model Description: test', '2025-11-09 04:08:50', '::1', 1),
(8, 'UPDATE', 'model', '1', '{\"model_desc\":\"test\"}', '{\"model_desc\":\"Lubricates engine parts to reduce friction and wear, ensuring smooth performance.\"}', '2025-11-09 04:10:17', '::1', 1),
(9, 'UPDATE', 'model', '2', '{\"model_desc\":\"test\"}', '{\"model_desc\":\"Transfers pressure in the braking system, allowing effective brake operation.\"}', '2025-11-09 04:10:36', '::1', 1),
(10, 'UPDATE', 'model', '3', '{\"model_desc\":\"test\"}', '{\"model_desc\":\"Enables smooth and easy steering by lubricating the steering system.\"}', '2025-11-09 04:10:48', '::1', 1),
(11, 'ADD', 'company', 'Company ID: 3', 'NULL', '{\"company_name\":\"Yamaha\",\"company_type_company_type_id\":1,\"status_status_id\":1}', '2025-11-09 04:11:56', '::1', 1),
(12, 'ADD', 'Model', '4', 'NULL', 'Model Name: Lubricants, Company ID: 3, Model Number: 004, Model Image: , Model Description: Used on mechanical joints and moving parts to reduce wear and friction.', '2025-11-09 04:12:50', '::1', 1),
(13, 'ADD', 'Employee', '1', 'NULL', 'Employee Name: Kavindu, Employee NIC: 200456789, Employee Email: , Employee Mobile: 0784567456, Employee Address: 23/2, colombo, Employee Description: Oversees the entire service center’s operations ensuring quality service, customer satisfaction and smooth workflow among technicians and staff.', '2025-11-09 04:17:35', '::1', 1),
(14, 'ADD', 'service_type', '1', 'NULL', '{\"ser_type_name\":\"Oil Change Service\",\"ser_type_description\":\"Replaces old engine oil and filters to keep the engine running smoothly.\",\"status_status_id\":1,\"ser_type_price_value\":1500}', '2025-11-09 04:41:43', '::1', 1),
(15, 'UPDATE', 'service_type', '1', '{\"ser_type_name\":\"Oil Change Service\"}', '{\"ser_type_name\":\"Oil Change Services\"}', '2025-11-09 04:41:57', '::1', 1),
(16, 'UPDATE', 'service_type', '1', '{\"ser_type_name\":\"Oil Change Services\"}', '{\"ser_type_name\":\"Oil Change Service\"}', '2025-11-09 04:42:02', '::1', 1),
(17, 'ADD', 'service_type', '2', 'NULL', '{\"ser_type_name\":\"Fluid Level Check & Refill\",\"ser_type_description\":\"Checks and refills essential fluids like coolant, brake, and transmission fluids.\",\"status_status_id\":1,\"ser_type_price_value\":2000}', '2025-11-09 04:42:32', '::1', 1),
(18, 'ADD', 'service_type', '3', 'NULL', '{\"ser_type_name\":\"Battery Check & Replacement\",\"ser_type_description\":\"Tests battery performance and installs a new one if needed.\",\"status_status_id\":1,\"ser_type_price_value\":3500}', '2025-11-09 04:42:56', '::1', 1),
(19, 'ADD', 'service_type', '4', 'NULL', '{\"ser_type_name\":\"Tire Rotation & Balancing\",\"ser_type_description\":\"Rotates and balances tires to ensure even wear and better handling.\",\"status_status_id\":1,\"ser_type_price_value\":2000}', '2025-11-09 04:43:20', '::1', 1),
(20, 'ADD', 'Customer', '1', 'NULL', 'Customer Name: Dulmi, Customer Email: dulmi10@gmail.com, Customer Mobile: 0756456783, Customer Description: for battery Check & Replacement', '2025-11-09 04:45:10', '::1', 1),
(21, 'ADD', 'Customer', '2', 'NULL', 'Customer Name: Hansi, Customer Email: hansi@gmail.com, Customer Mobile: 0767834562, Customer Description: For oil change service', '2025-11-09 04:46:22', '::1', 1),
(22, 'UPDATE', 'customer', '1', '{\"cus_desc\":\"for battery Check & Replacement\"}', '{\"cus_desc\":\"For battery Check & Replacement\"}', '2025-11-09 04:46:38', '::1', 1),
(23, 'ADD', 'company', 'Company ID: 4', 'NULL', '{\"company_name\":\"Toyota\",\"company_type_company_type_id\":2,\"status_status_id\":1}', '2025-11-09 04:47:09', '::1', 1),
(24, 'ADD', 'Model', '5', 'NULL', 'Model Name: Toyota Aqua 2024, Company ID: 4, Model Number: , Model Image: , Model Description: ', '2025-11-09 04:47:51', '::1', 1),
(25, 'UPDATE', 'model', '5', '{\"model_name\":\"Toyota Aqua 2024\"}', '{\"model_name\":\"Toyota Aqua\"}', '2025-11-09 04:48:05', '::1', 1),
(26, 'ADD', 'Vehicle', '1', 'NULL', 'Model ID: 5, Vehicle Plate Number: BYK3456, Vehicle Year: 2024, Status ID: 1, Customer ID: 1, Vehicle Image: , Vehicle Description: A compact hybrid hatchback offering excellent fuel efficiency, smooth performance and eco-friendly urban driving.', '2025-11-09 04:51:46', '::1', 1),
(27, 'UPDATE', 'model', '5', '{\"model_name\":\"Toyota Aqua\"}', '{\"model_name\":\"Aqua\"}', '2025-11-09 04:52:39', '::1', 1),
(28, 'UPDATE', 'vehicle', '1', '{\"vehi_plate_nb\":\"BYK3456\"}', '{\"vehi_plate_nb\":\"BYK3457\"}', '2025-11-09 04:53:20', '::1', 1),
(29, 'ADD', 'company', 'Company ID: 5', 'NULL', '{\"company_name\":\"BMW 3 Series\",\"company_type_company_type_id\":2,\"status_status_id\":1}', '2025-11-09 04:54:41', '::1', 1),
(30, 'UPDATE', 'Company', '5', '{\"company_name\":\"BMW 3 Series\"}', '{\"company_name\":\"BMW\"}', '2025-11-09 04:54:48', '::1', 1),
(31, 'ADD', 'Model', '6', 'NULL', 'Model Name: 3 Series, Company ID: 5, Model Number: , Model Image: , Model Description: ', '2025-11-09 04:54:56', '::1', 1),
(32, 'ADD', 'Vehicle', '2', 'NULL', 'Model ID: 6, Vehicle Plate Number: DRL2897, Vehicle Year: 2022, Status ID: 1, Customer ID: 2, Vehicle Image: , Vehicle Description: A luxury SUV combining performance and comfort, featuring advanced driver-assistance systems and powerful engine options.', '2025-11-09 04:56:45', '::1', 1),
(33, 'ADD', 'Employee', '2', 'NULL', 'Employee Name: Hasaranga, Employee NIC: 2007854367, Employee Email: hasaranga@gmail.com, Employee Mobile: 075673452, Employee Address: 23, veyangoda, Employee Description: Acts as the link between customers and the service team, helping clients understand repair needs, costs, and timelines.', '2025-11-09 05:18:17', '::1', 1),
(34, 'UPDATE', 'employee', '1', '{\"emp_email\":\"\"}', '{\"emp_email\":\"kavindu@gmail.com\"}', '2025-11-09 05:18:48', '::1', 1),
(35, 'UPDATE', 'user', '1', '{\"user_name\":\"nimal Hewage\",\"user_email\":\"nimal@gmail.com\",\"user_description\":\"test\"}', '{\"user_name\":\"Dulmi Hasaranga\",\"user_email\":\"dulmi@gmail.com\",\"user_description\":\"Main admin in the vehicle service system \"}', '2025-11-09 05:22:12', '::1', 1),
(36, 'UPDATE', 'user', '1', '{\"user_password\":\"[ENCRYPTED_OLD_PASSWORD]\"}', '{\"user_password\":\"[ENCRYPTED_NEW_PASSWORD]\"}', '2025-11-09 05:26:07', '::1', 1),
(37, 'UPDATE', 'appointment_request', '1', 'Status: Pending', 'Status: Approved', '2025-11-09 05:56:55', '::1', 1),
(38, 'ADD', 'User', '2', 'NULL', 'User name: Sasanka, UserType ID: 2, User NIC: 2007895678, User Email: sasanka@gmail.com, user_password: ENCRYPTED_NEW_PASSWORD, User Description: Admin in this system  ', '2025-11-09 06:06:58', '::1', 1),
(39, 'ADD', 'Sales Reps', '1', 'NULL', 'Rep Index: 001, Rep Name: Nimal Perera, Rep Email: , Rep Mobile: 07456789345, Company ID: 1, Status ID: 1, Rep Description: Toyota company supplier', '2025-11-09 06:51:10', '::1', 2),
(40, 'UPDATE', 'sales_reps', '1', '{\"rep_mobile\":\"0745678934\"}', '{\"rep_mobile\":\"0745678931\"}', '2025-11-09 06:51:25', '::1', 2),
(41, 'ADD', 'grn', '2', 'NULL', '{\"grn_nb\":\"002\",\"grn_added_date_manual\":\"2025-11-09\",\"grn_discount\":10,\"sales_rep_id\":1,\"payment_methods_pm_id\":1,\"grn_disc\":\"supplier\",\"items\":[{\"grn_item_id\":1,\"model_model_id\":1,\"grn_item_qty\":20,\"grn_item_des\":\"for toyota engines \",\"grn_item_img\":\"\",\"grn_item_buying_price\":2000,\"grn_item_selling_price\":3000,\"grn_item_discount\":10}]}', '2025-11-09 06:57:10', '::1', 2),
(42, 'ADD', 'invoice', '1', 'NULL', '{\"inv_number\":\"INV-2025001\",\"customer_cus_id\":1,\"vehicle_vehi_id\":1,\"inv_to_be_paid\":0,\"inv_total_paid\":2430,\"inv_date\":\"2025-11-09\",\"inv_desc\":\"For tire replacement\",\"inv_serviced_km\":2000,\"inv_serviced_next_km\":3000,\"inv_serviced_next_date\":\"2025-12-30\",\"inv_service_discount\":10,\"payment_methods_pm_id\":1,\"employee_emp_id\":1,\"inv_service_types\":[],\"inv_items\":[{\"stock_id\":1,\"inv_item_qty\":1,\"inv_item_sold_price\":3000,\"inv_item_sold_discount\":10}]}', '2025-11-09 07:11:26', '::1', 2),
(43, 'CANCEL', 'invoice', '1', '{\"inv_status\":\"Active\"}', '{\"inv_status\":\"Cancelled\"}', '2025-11-09 07:12:31', '::1', 2),
(44, 'ADD', 'Sales Reps', '2', 'NULL', 'Rep Index: 002, Rep Name: Kasuni Fernando, Rep Email: , Rep Mobile: 07345672345, Company ID: 2, Status ID: 1, Rep Description: For supplier goods', '2025-11-09 07:37:30', '::1', 2),
(45, 'UPDATE', 'sales_reps', '2', '{\"rep_desc\":\"For supplier goods\"}', '{\"rep_desc\":\"For Honda supplier \"}', '2025-11-09 07:37:51', '::1', 2),
(46, 'UPDATE', 'sales_reps', '2', '{\"rep_desc\":\"For Honda supplier \"}', '{\"rep_desc\":\"Honda supplier \"}', '2025-11-09 07:37:58', '::1', 2),
(47, 'UPDATE', 'sales_reps', '2', '{\"rep_desc\":\"Honda supplier \"}', '{\"rep_desc\":\"Honda company supplier \"}', '2025-11-09 07:38:09', '::1', 2),
(48, 'ADD', 'grn', '3', 'NULL', '{\"grn_nb\":\"003\",\"grn_added_date_manual\":\"2025-11-09\",\"grn_discount\":0,\"sales_rep_id\":2,\"payment_methods_pm_id\":1,\"grn_disc\":\"supplier\",\"items\":[{\"grn_item_id\":2,\"model_model_id\":2,\"grn_item_qty\":20,\"grn_item_des\":\"for brake\",\"grn_item_img\":\"\",\"grn_item_buying_price\":3000,\"grn_item_selling_price\":4000,\"grn_item_discount\":10}]}', '2025-11-09 07:39:32', '::1', 2),
(49, 'ADD', 'invoice', '2', 'NULL', '{\"inv_number\":\"INV-2025002\",\"customer_cus_id\":2,\"vehicle_vehi_id\":2,\"inv_to_be_paid\":0,\"inv_total_paid\":7200,\"inv_date\":\"2025-11-09\",\"inv_desc\":\"for battey\",\"inv_serviced_km\":3000,\"inv_serviced_next_km\":2000,\"inv_serviced_next_date\":\"2025-11-11\",\"inv_service_discount\":0,\"payment_methods_pm_id\":1,\"employee_emp_id\":2,\"inv_service_types\":[],\"inv_items\":[{\"stock_id\":2,\"inv_item_qty\":2,\"inv_item_sold_price\":4000,\"inv_item_sold_discount\":10}]}', '2025-11-09 07:41:39', '::1', 2),
(50, 'ADD', 'invoice', '3', 'NULL', '{\"inv_number\":\"INV-2025001\",\"customer_cus_id\":2,\"vehicle_vehi_id\":2,\"inv_to_be_paid\":0,\"inv_total_paid\":3000,\"inv_date\":\"2025-11-09\",\"inv_desc\":\"for break\",\"inv_serviced_km\":2000,\"inv_serviced_next_km\":4000,\"inv_serviced_next_date\":\"2025-11-10\",\"inv_service_discount\":0,\"payment_methods_pm_id\":1,\"employee_emp_id\":2,\"inv_service_types\":[],\"inv_items\":[{\"stock_id\":2,\"inv_item_qty\":1,\"inv_item_sold_price\":4000,\"inv_item_sold_discount\":25}]}', '2025-11-09 07:53:00', '::1', 2),
(51, 'ADD', 'invoice', '4', 'NULL', '{\"inv_number\":\"INV-2025002\",\"customer_cus_id\":1,\"vehicle_vehi_id\":1,\"inv_to_be_paid\":0,\"inv_total_paid\":2000.1,\"inv_date\":\"2025-11-09\",\"inv_desc\":\"for engine\",\"inv_serviced_km\":5000,\"inv_serviced_next_km\":8000,\"inv_serviced_next_date\":\"2025-11-12\",\"inv_service_discount\":0,\"payment_methods_pm_id\":1,\"employee_emp_id\":1,\"inv_service_types\":[],\"inv_items\":[{\"stock_id\":1,\"inv_item_qty\":1,\"inv_item_sold_price\":3000,\"inv_item_sold_discount\":33.33}]}', '2025-11-09 07:55:48', '::1', 2),
(52, 'ADD', 'invoice', '5', 'NULL', '{\"inv_number\":\"INV-2025003\",\"customer_cus_id\":2,\"vehicle_vehi_id\":2,\"inv_to_be_paid\":0,\"inv_total_paid\":7500,\"inv_date\":\"2025-11-09\",\"inv_desc\":\"for break\",\"inv_serviced_km\":3000,\"inv_serviced_next_km\":2000,\"inv_serviced_next_date\":\"2025-11-14\",\"inv_service_discount\":0,\"payment_methods_pm_id\":1,\"employee_emp_id\":2,\"inv_service_types\":[{\"service_type_ser_type_id\":1,\"invoice_has_service_type_discount\":0}],\"inv_items\":[{\"stock_id\":1,\"inv_item_qty\":2,\"inv_item_sold_price\":3000,\"inv_item_sold_discount\":0}]}', '2025-11-09 07:58:18', '::1', 2),
(53, 'ADD', 'grn', '4', 'NULL', '{\"grn_nb\":\"004\",\"grn_added_date_manual\":\"2025-11-09\",\"grn_discount\":10,\"sales_rep_id\":1,\"payment_methods_pm_id\":1,\"grn_disc\":\"for vehicle\",\"items\":[{\"grn_item_id\":3,\"model_model_id\":1,\"grn_item_qty\":20,\"grn_item_des\":\"for vehicle\",\"grn_item_img\":\"\",\"grn_item_buying_price\":3000,\"grn_item_selling_price\":4000,\"grn_item_discount\":10},{\"grn_item_id\":4,\"model_model_id\":1,\"grn_item_qty\":10,\"grn_item_des\":\"for vehicles \",\"grn_item_img\":\"\",\"grn_item_buying_price\":4000,\"grn_item_selling_price\":3500,\"grn_item_discount\":10}]}', '2025-12-06 12:35:31', '::1', 1),
(54, 'ADD', 'User', '3', 'NULL', 'User name: Heshan Deshapriya, UserType ID: 3, User NIC: 200301100345, User Email: heshandesh@gmail.com, user_password: ENCRYPTED_NEW_PASSWORD, User Description: New Manager', '2025-12-06 13:00:29', '::1', 1),
(55, 'UPDATE', 'user', '3', '{\"user_description\":\"New Manager\"}', '{\"user_description\":\"Description edited\"}', '2025-12-06 13:01:57', '::1', 1);

-- --------------------------------------------------------

--
-- Table structure for table `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` int(11) NOT NULL,
  `customer_id` varchar(50) NOT NULL,
  `sender` varchar(50) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `chat_messages`
--

INSERT INTO `chat_messages` (`id`, `customer_id`, `sender`, `message`, `created_at`) VALUES
(1, '20251101223057834', 'user', 'Hi', '2025-11-10 04:59:56'),
(2, '20251101223057834', 'bot', 'Hello! How can I assist you today?', '2025-11-10 04:59:57'),
(3, '20251101223057834', 'user', 'Who are you?', '2025-11-10 05:00:07'),
(4, '20251101223057834', 'bot', 'I am the AI assistant for ApexCenter, here to provide you with information about our services, opening hours, and any other inquiries related to our automotive services. How can I assist you today?', '2025-11-10 05:00:09'),
(5, '20251101223057834', 'user', 'hey', '2025-11-10 06:44:39'),
(6, '20251101223057834', 'user', 'hey', '2025-11-10 06:45:54'),
(7, '20251101223057834', 'bot', 'Hello! How can I assist you today?', '2025-11-10 06:45:57'),
(8, '20251101223057834', 'user', 'what are your open time', '2025-11-10 06:46:14'),
(9, '20251101223057834', 'bot', 'ApexCenter is open on the following days and times:\n\n- Thursday: 09:00 AM to 05:00 PM\n- Friday: 09:00 AM to 05:00 PM\n\nWe are closed on Monday, Tuesday, Wednesday, Saturday, and Sunday. If you have any further questions or need assistance, feel free to ask!', '2025-11-10 06:46:17'),
(10, '20251101223057834', 'user', 'Hello which time do you open', '2025-11-10 06:47:10'),
(11, '20251101223057834', 'bot', 'Thank you for reaching out to ApexCenter. Unfortunately, we are currently closed. Our hours are as follows: we are closed on all days of the week, including Monday through Sunday. If you have any questions about our services, please feel free to ask!', '2025-11-10 06:47:13'),
(12, '20251101223057834', 'user', 'DO you open today', '2025-11-10 06:47:57'),
(13, '20251101223057834', 'bot', 'ApexCenter is closed today, Monday, November 10, 2025. Our next opening will be on Thursday from 09:00 AM to 10:00 AM. If you have any questions about our services or need assistance, please let me know!', '2025-11-10 06:47:59'),
(14, '20251101223057834', 'user', 'which days you open', '2025-11-10 06:48:13'),
(15, '20251101223057834', 'bot', 'ApexCenter is open on Thursdays from 09:00 AM to 10:00 AM. We are closed on all other days. If you have any questions about our services or need assistance, feel free to ask!', '2025-11-10 06:48:15'),
(16, '20251101223057834', 'user', 'Which time do you open', '2025-11-10 06:51:27'),
(17, '20251101223057834', 'bot', 'ApexCenter opens at 07:00 AM on Mondays. Please let me know if you need information about our services or anything else!', '2025-11-10 06:51:29'),
(18, '20251101223057834', 'user', 'do you open today', '2025-11-10 06:51:41'),
(19, '20251101223057834', 'bot', 'Yes, we are open today, Monday, November 10, 2025, from 07:00 to 17:00. How can I assist you with our services?', '2025-11-10 06:51:42'),
(20, '20251101223057834', 'user', 'what are the other days you open', '2025-11-10 06:52:01'),
(21, '20251101223057834', 'bot', 'ApexCenter is open only on Mondays from 07:00 AM to 05:00 PM. We are closed on Tuesdays through Sundays. If you have any questions or need to schedule a service, feel free to ask!', '2025-11-10 06:52:03'),
(22, '20251101223057834', 'user', 'what is the time is opening wednesday', '2025-11-10 07:09:51'),
(23, '20251101223057834', 'bot', 'ApexCenter is open on Wednesday from 10:00 AM to 5:00 PM. If you need any services, feel free to let me know!', '2025-11-10 07:09:54'),
(24, '20251101223057834', 'user', 'what are the services ', '2025-11-10 07:11:05'),
(25, '20251101223057834', 'bot', 'At ApexCenter, we offer the following services: \n\n- Oil Change\n- Tire Rotation\n- Brake Inspection\n- Full Tune-Up\n\nIf you need assistance with any of these services, feel free to ask!', '2025-11-10 07:11:07'),
(26, '20251101223057834', 'user', 'what is the time open tuesday', '2025-11-10 07:13:23'),
(27, '20251101223057834', 'bot', 'ApexCenter is closed on Tuesdays. If you need assistance with our services, feel free to ask!', '2025-11-10 07:13:25'),
(28, '20251206181211341', 'user', 'jghfjghv', '2025-12-06 12:42:19'),
(29, '20251206181211341', 'bot', 'I’m sorry, but I can’t assist with that. If you have any questions about our services or hours, feel free to ask!', '2025-12-06 12:42:21');

-- --------------------------------------------------------

--
-- Table structure for table `company`
--

CREATE TABLE `company` (
  `company_id` int(11) NOT NULL,
  `company_name` varchar(45) NOT NULL,
  `company_type_company_type_id` int(11) NOT NULL,
  `company_reg_date` datetime NOT NULL,
  `status_status_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `company`
--

INSERT INTO `company` (`company_id`, `company_name`, `company_type_company_type_id`, `company_reg_date`, `status_status_id`) VALUES
(1, 'Toyota', 1, '2025-11-09 09:35:00', 1),
(2, 'Honda', 1, '2025-11-09 09:36:04', 1),
(3, 'Yamaha', 1, '2025-11-09 09:41:56', 1),
(4, 'Toyota', 2, '2025-11-09 10:17:09', 1),
(5, 'BMW', 2, '2025-11-09 10:24:41', 1);

-- --------------------------------------------------------

--
-- Table structure for table `company_type`
--

CREATE TABLE `company_type` (
  `company_type_id` int(11) NOT NULL,
  `company_type_name` varchar(45) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `company_type`
--

INSERT INTO `company_type` (`company_type_id`, `company_type_name`) VALUES
(1, 'Spare Parts'),
(2, 'Vehical');

-- --------------------------------------------------------

--
-- Table structure for table `customer`
--

CREATE TABLE `customer` (
  `cus_id` int(11) NOT NULL,
  `cus_name` varchar(45) NOT NULL,
  `cus_mobile` varchar(10) NOT NULL,
  `cus_reg_date` datetime NOT NULL,
  `cus_desc` text NOT NULL,
  `cus_email` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `customer`
--

INSERT INTO `customer` (`cus_id`, `cus_name`, `cus_mobile`, `cus_reg_date`, `cus_desc`, `cus_email`) VALUES
(1, 'Dulmi', '0756456783', '2025-11-09 10:15:10', 'For battery Check & Replacement', 'dulmi10@gmail.com'),
(2, 'Hansi', '0767834562', '2025-11-09 10:16:22', 'For oil change service', 'hansi@gmail.com');

-- --------------------------------------------------------

--
-- Table structure for table `damage_return`
--

CREATE TABLE `damage_return` (
  `dmg_return_id` int(11) NOT NULL,
  `invoice_inv_id` int(11) NOT NULL,
  `dmg_return_desc` tinytext DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `damage_return_item`
--

CREATE TABLE `damage_return_item` (
  `dmg_return_item_id` int(11) NOT NULL,
  `damage_return_dmg_return_id` int(11) NOT NULL,
  `invoice_items_inv_item_id` int(11) NOT NULL,
  `dmg_return_item_desc` tinytext DEFAULT NULL,
  `dmg_return_item_qty` double NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `employee`
--

CREATE TABLE `employee` (
  `emp_id` int(11) NOT NULL,
  `emp_name` varchar(45) NOT NULL,
  `emp_nic` varchar(15) NOT NULL,
  `emp_email` varchar(45) DEFAULT NULL,
  `emp_mobile` varchar(15) NOT NULL,
  `emp_address` tinytext DEFAULT NULL,
  `emp_reg_date` timestamp NULL DEFAULT NULL,
  `emp_description` tinytext DEFAULT NULL,
  `status_status_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `employee`
--

INSERT INTO `employee` (`emp_id`, `emp_name`, `emp_nic`, `emp_email`, `emp_mobile`, `emp_address`, `emp_reg_date`, `emp_description`, `status_status_id`) VALUES
(1, 'Kavindu', '200456789', 'kavindu@gmail.com', '0784567456', '23/2, colombo', '2025-11-09 04:17:35', 'Oversees the entire service center’s operations ensuring quality service, customer satisfaction and smooth workflow among technicians and staff.', 1),
(2, 'Hasaranga', '2007854367', 'hasaranga@gmail.com', '075673452', '23, veyangoda', '2025-11-09 05:18:17', 'Acts as the link between customers and the service team, helping clients understand repair needs, costs, and timelines.', 1);

-- --------------------------------------------------------

--
-- Table structure for table `grn`
--

CREATE TABLE `grn` (
  `grn_id` int(11) NOT NULL,
  `grn_nb` varchar(45) DEFAULT NULL,
  `grn_added_date_auto` date NOT NULL,
  `grn_added_date_manual` date DEFAULT NULL,
  `grn_discount` varchar(10) DEFAULT NULL,
  `sales_reps_rep_id` int(11) NOT NULL,
  `payment_methods_pm_id` int(11) NOT NULL,
  `grn_disc` varchar(45) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `grn`
--

INSERT INTO `grn` (`grn_id`, `grn_nb`, `grn_added_date_auto`, `grn_added_date_manual`, `grn_discount`, `sales_reps_rep_id`, `payment_methods_pm_id`, `grn_disc`) VALUES
(1, '001', '2025-11-09', '2025-10-30', '10', 1, 1, 'Company distributer'),
(2, '002', '2025-11-09', '2025-11-09', '10', 1, 1, 'supplier'),
(3, '003', '2025-11-09', '2025-11-09', '0', 2, 1, 'supplier'),
(4, '004', '2025-12-06', '2025-11-09', '10', 1, 1, 'for vehicle');

-- --------------------------------------------------------

--
-- Table structure for table `grn_items`
--

CREATE TABLE `grn_items` (
  `grn_item_id` int(11) NOT NULL,
  `grn_grn_id` int(11) NOT NULL,
  `model_model_id` int(11) NOT NULL,
  `grn_item_qty` double NOT NULL,
  `grn_item_des` varchar(50) DEFAULT NULL,
  `grn_item_img` varchar(45) DEFAULT NULL,
  `grn_item_buying_price` double NOT NULL,
  `grn_item_selling_price` double NOT NULL,
  `grn_item_discount` double DEFAULT NULL,
  `stock_stock_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `grn_items`
--

INSERT INTO `grn_items` (`grn_item_id`, `grn_grn_id`, `model_model_id`, `grn_item_qty`, `grn_item_des`, `grn_item_img`, `grn_item_buying_price`, `grn_item_selling_price`, `grn_item_discount`, `stock_stock_id`) VALUES
(1, 2, 1, 20, 'for toyota engines ', '', 2000, 3000, 10, 1),
(2, 3, 2, 20, 'for brake', '', 3000, 4000, 10, 2),
(3, 4, 1, 20, 'for vehicle', '', 3000, 4000, 10, 3),
(4, 4, 1, 10, 'for vehicles ', '', 4000, 3500, 10, 4);

-- --------------------------------------------------------

--
-- Table structure for table `invoice`
--

CREATE TABLE `invoice` (
  `inv_id` int(11) NOT NULL,
  `inv_number` varchar(45) NOT NULL,
  `vehicle_vehi_id` int(11) NOT NULL,
  `customer_cus_id` int(11) NOT NULL,
  `inv_to_be_paid` double DEFAULT NULL,
  `inv_total_paid` double DEFAULT NULL,
  `inv_date` datetime NOT NULL,
  `inv_desc` tinytext DEFAULT NULL,
  `inv_serviced_km` int(11) DEFAULT NULL,
  `inv_serviced_next_km` int(11) DEFAULT NULL,
  `inv_serviced_next_date` date DEFAULT NULL,
  `inv_service_discount` double DEFAULT NULL,
  `payment_methods_pm_id` int(11) NOT NULL,
  `inv_date_auto` datetime DEFAULT NULL,
  `employee_emp_id` int(11) NOT NULL,
  `status_status_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `invoice`
--

INSERT INTO `invoice` (`inv_id`, `inv_number`, `vehicle_vehi_id`, `customer_cus_id`, `inv_to_be_paid`, `inv_total_paid`, `inv_date`, `inv_desc`, `inv_serviced_km`, `inv_serviced_next_km`, `inv_serviced_next_date`, `inv_service_discount`, `payment_methods_pm_id`, `inv_date_auto`, `employee_emp_id`, `status_status_id`) VALUES
(3, 'INV-2025001', 2, 2, 0, 3000, '2025-11-06 00:00:00', 'for break', 2000, 4000, '2025-11-10', 0, 1, '2025-11-09 13:23:00', 2, 1),
(4, 'INV-2025002', 1, 1, 0, 2000.1, '2025-11-07 00:00:00', 'for engine', 5000, 8000, '2025-11-12', 0, 1, '2025-11-09 13:25:48', 1, 1),
(5, 'INV-2025003', 2, 2, 0, 7500, '2025-11-08 00:00:00', 'for break', 3000, 2000, '2025-11-14', 0, 1, '2025-11-09 13:28:18', 2, 1);

-- --------------------------------------------------------

--
-- Table structure for table `invoice_has_service_type`
--

CREATE TABLE `invoice_has_service_type` (
  `invoice_has_service_type_id` int(11) NOT NULL,
  `invoice_inv_id` int(11) NOT NULL,
  `service_type_ser_type_id` int(11) NOT NULL,
  `invoice_has_service_type_discount` double DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `invoice_has_service_type`
--

INSERT INTO `invoice_has_service_type` (`invoice_has_service_type_id`, `invoice_inv_id`, `service_type_ser_type_id`, `invoice_has_service_type_discount`) VALUES
(1, 5, 1, 0);

-- --------------------------------------------------------

--
-- Table structure for table `invoice_items`
--

CREATE TABLE `invoice_items` (
  `inv_item_id` int(11) NOT NULL,
  `invoice_inv_id` int(11) NOT NULL,
  `stock_stock_id` int(11) NOT NULL,
  `inv_item_qty` double NOT NULL,
  `inv_item_sold_price` double DEFAULT NULL,
  `inv_item_sold_discount` double DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `invoice_items`
--

INSERT INTO `invoice_items` (`inv_item_id`, `invoice_inv_id`, `stock_stock_id`, `inv_item_qty`, `inv_item_sold_price`, `inv_item_sold_discount`) VALUES
(3, 3, 2, 1, 4000, 25),
(4, 4, 1, 1, 3000, 33.33),
(5, 5, 1, 2, 3000, 0);

-- --------------------------------------------------------

--
-- Table structure for table `model`
--

CREATE TABLE `model` (
  `model_id` int(11) NOT NULL,
  `model_name` varchar(45) NOT NULL,
  `company_company_id` int(11) NOT NULL,
  `model_nb` varchar(45) DEFAULT NULL,
  `model_img` varchar(45) DEFAULT NULL,
  `model_desc` tinytext DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `model`
--

INSERT INTO `model` (`model_id`, `model_name`, `company_company_id`, `model_nb`, `model_img`, `model_desc`) VALUES
(1, 'Engine Oil', 1, '001', '', 'Lubricates engine parts to reduce friction and wear, ensuring smooth performance.'),
(2, 'Brake fluid', 2, '002', '', 'Transfers pressure in the braking system, allowing effective brake operation.'),
(3, 'Power Steering Fluid', 1, '003', '', 'Enables smooth and easy steering by lubricating the steering system.'),
(4, 'Lubricants', 3, '004', '', 'Used on mechanical joints and moving parts to reduce wear and friction.'),
(5, 'Aqua', 4, '', '', ''),
(6, '3 Series', 5, '', '', '');

-- --------------------------------------------------------

--
-- Table structure for table `payment_methods`
--

CREATE TABLE `payment_methods` (
  `pm_id` int(11) NOT NULL,
  `pm_type` varchar(45) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `payment_methods`
--

INSERT INTO `payment_methods` (`pm_id`, `pm_type`) VALUES
(1, 'cash'),
(2, 'check'),
(3, 'card'),
(4, 'bank');

-- --------------------------------------------------------

--
-- Table structure for table `sales_reps`
--

CREATE TABLE `sales_reps` (
  `rep_id` int(11) NOT NULL,
  `rep_index` varchar(45) NOT NULL,
  `rep_name` varchar(45) NOT NULL,
  `rep_email` varchar(45) DEFAULT NULL,
  `rep_mobile` varchar(10) DEFAULT NULL,
  `company_company_id` int(11) NOT NULL,
  `rep_reg_date` datetime NOT NULL,
  `status_status_id` int(11) NOT NULL,
  `rep_desc` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `sales_reps`
--

INSERT INTO `sales_reps` (`rep_id`, `rep_index`, `rep_name`, `rep_email`, `rep_mobile`, `company_company_id`, `rep_reg_date`, `status_status_id`, `rep_desc`) VALUES
(1, '001', 'Nimal Perera', '', '0745678931', 1, '2025-11-09 12:21:10', 1, 'Toyota company supplier'),
(2, '002', 'Kasuni Fernando', '', '0734567234', 2, '2025-11-09 13:07:30', 1, 'Honda company supplier ');

-- --------------------------------------------------------

--
-- Table structure for table `service_type`
--

CREATE TABLE `service_type` (
  `ser_type_id` int(11) NOT NULL,
  `ser_type_name` varchar(45) NOT NULL,
  `status_status_id` int(11) NOT NULL,
  `ser_type_description` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `service_type`
--

INSERT INTO `service_type` (`ser_type_id`, `ser_type_name`, `status_status_id`, `ser_type_description`) VALUES
(1, 'Oil Change Service', 1, 'Replaces old engine oil and filters to keep the engine running smoothly.'),
(2, 'Fluid Level Check & Refill', 1, 'Checks and refills essential fluids like coolant, brake, and transmission fluids.'),
(3, 'Battery Check & Replacement', 1, 'Tests battery performance and installs a new one if needed.'),
(4, 'Tire Rotation & Balancing', 1, 'Rotates and balances tires to ensure even wear and better handling.');

-- --------------------------------------------------------

--
-- Table structure for table `service_type_price`
--

CREATE TABLE `service_type_price` (
  `ser_type_price_id` int(11) NOT NULL,
  `service_type_ser_type_id` int(11) NOT NULL,
  `ser_type_price_value` double NOT NULL,
  `ser_type_price_added_date` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `service_type_price`
--

INSERT INTO `service_type_price` (`ser_type_price_id`, `service_type_ser_type_id`, `ser_type_price_value`, `ser_type_price_added_date`) VALUES
(1, 1, 1500, '2025-11-09 10:11:43'),
(2, 2, 2000, '2025-11-09 10:12:32'),
(3, 3, 3500, '2025-11-09 10:12:56'),
(4, 4, 2000, '2025-11-09 10:13:20');

-- --------------------------------------------------------

--
-- Table structure for table `status`
--

CREATE TABLE `status` (
  `status_id` int(11) NOT NULL,
  `status_name` varchar(45) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `status`
--

INSERT INTO `status` (`status_id`, `status_name`) VALUES
(1, 'Active'),
(2, 'Deactive'),
(3, 'Cancelled');

-- --------------------------------------------------------

--
-- Table structure for table `stock`
--

CREATE TABLE `stock` (
  `stock_id` int(11) NOT NULL,
  `stock_qty` double NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `stock`
--

INSERT INTO `stock` (`stock_id`, `stock_qty`) VALUES
(1, 17),
(2, 17),
(3, 20),
(4, 10);

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `user_id` int(11) NOT NULL,
  `user_name` varchar(45) NOT NULL,
  `user_type_user_type_id` int(11) NOT NULL,
  `user_nic` varchar(15) DEFAULT NULL,
  `user_email` varchar(45) DEFAULT NULL,
  `user_password` varchar(60) DEFAULT NULL,
  `user_reg_date` datetime NOT NULL,
  `user_description` tinytext DEFAULT NULL,
  `status_status_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`user_id`, `user_name`, `user_type_user_type_id`, `user_nic`, `user_email`, `user_password`, `user_reg_date`, `user_description`, `status_status_id`) VALUES
(1, 'Dulmi Hasaranga', 1, '20020515', 'dulmi@gmail.com', '$2y$10$FSNRdb/RDWekmECgfzLpl.dOnidLpYmZVRx89bfiBqdqNhRGcYMFS', '2025-07-29 06:45:58', 'Main admin in the vehicle service system ', 1),
(2, 'Sasanka', 2, '2007895678', 'sasanka@gmail.com', '$2y$10$yfD2eqR4H7FjrwXaE6wgquXpmGf7aDYaXLnUQCxL17piH0Md8ymCS', '2025-11-09 11:36:58', 'Admin in this system  ', 1),
(3, 'Heshan Deshapriya', 3, '200301100345', 'heshandesh@gmail.com', '$2y$10$SzIFKps4tPG1UvecGU9gn./0bqolnJUkc2HVYPMwXuof8.BomGwNW', '2025-12-06 18:30:29', 'Description edited', 1);

-- --------------------------------------------------------

--
-- Table structure for table `user_type`
--

CREATE TABLE `user_type` (
  `user_type_id` int(11) NOT NULL,
  `user_type_name` varchar(45) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `user_type`
--

INSERT INTO `user_type` (`user_type_id`, `user_type_name`) VALUES
(1, 'Administrator'),
(2, 'Admin'),
(3, 'Employee');

-- --------------------------------------------------------

--
-- Table structure for table `vehicle`
--

CREATE TABLE `vehicle` (
  `vehi_id` int(11) NOT NULL,
  `model_model_id` int(11) NOT NULL,
  `vehi_plate_nb` varchar(20) NOT NULL,
  `vehi_year` year(4) DEFAULT NULL,
  `status_status_id` int(11) NOT NULL,
  `customer_cus_id` int(11) NOT NULL,
  `vehi_image1` varchar(45) DEFAULT NULL,
  `vehi_desc` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `vehicle`
--

INSERT INTO `vehicle` (`vehi_id`, `model_model_id`, `vehi_plate_nb`, `vehi_year`, `status_status_id`, `customer_cus_id`, `vehi_image1`, `vehi_desc`) VALUES
(1, 5, 'BYK3457', '2024', 1, 1, '', 'A compact hybrid hatchback offering excellent fuel'),
(2, 6, 'DRL2897', '2022', 1, 2, '', 'A luxury SUV combining performance and comfort, fe');

-- --------------------------------------------------------

--
-- Table structure for table `weekly_hours`
--

CREATE TABLE `weekly_hours` (
  `id` int(11) NOT NULL,
  `day_of_week` enum('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
  `open_time` time NOT NULL,
  `close_time` time NOT NULL,
  `is_closed` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `weekly_hours`
--

INSERT INTO `weekly_hours` (`id`, `day_of_week`, `open_time`, `close_time`, `is_closed`) VALUES
(1, 'Monday', '09:00:00', '17:00:00', 0),
(2, 'Tuesday', '09:00:00', '18:00:00', 0),
(3, 'Wednesday', '10:00:00', '17:00:00', 0),
(4, 'Thursday', '09:00:00', '10:00:00', 0),
(5, 'Friday', '09:00:00', '17:00:00', 0),
(6, 'Saturday', '09:00:00', '00:00:00', 0),
(7, 'Sunday', '00:00:00', '00:00:00', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `appointment_request`
--
ALTER TABLE `appointment_request`
  ADD PRIMARY KEY (`appointment_id`);

--
-- Indexes for table `appointment_request_has_service_type`
--
ALTER TABLE `appointment_request_has_service_type`
  ADD PRIMARY KEY (`appointment_request_has_service_type_id`),
  ADD KEY `fk_appointment_request_has_service_type_service_type1_idx` (`service_type_ser_type_id`),
  ADD KEY `fk_appointment_request_has_service_type_appointment_request_idx` (`appointment_request_appointment_id`);

--
-- Indexes for table `audit`
--
ALTER TABLE `audit`
  ADD PRIMARY KEY (`audit_id`),
  ADD KEY `fk_audit_user_idx` (`user_user_id`);

--
-- Indexes for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `company`
--
ALTER TABLE `company`
  ADD PRIMARY KEY (`company_id`),
  ADD KEY `fk_company_company_type1_idx` (`company_type_company_type_id`),
  ADD KEY `fk_company_status1_idx` (`status_status_id`);

--
-- Indexes for table `company_type`
--
ALTER TABLE `company_type`
  ADD PRIMARY KEY (`company_type_id`);

--
-- Indexes for table `customer`
--
ALTER TABLE `customer`
  ADD PRIMARY KEY (`cus_id`);

--
-- Indexes for table `damage_return`
--
ALTER TABLE `damage_return`
  ADD PRIMARY KEY (`dmg_return_id`),
  ADD KEY `fk_damage_return_invoice1_idx` (`invoice_inv_id`);

--
-- Indexes for table `damage_return_item`
--
ALTER TABLE `damage_return_item`
  ADD PRIMARY KEY (`dmg_return_item_id`),
  ADD KEY `fk_damage_return_item_invoice_items1_idx` (`invoice_items_inv_item_id`),
  ADD KEY `fk_damage_return_item_damage_return1_idx` (`damage_return_dmg_return_id`);

--
-- Indexes for table `employee`
--
ALTER TABLE `employee`
  ADD PRIMARY KEY (`emp_id`),
  ADD KEY `fk_employee_status1_idx` (`status_status_id`);

--
-- Indexes for table `grn`
--
ALTER TABLE `grn`
  ADD PRIMARY KEY (`grn_id`),
  ADD KEY `fk_grn_sales_reps1_idx` (`sales_reps_rep_id`),
  ADD KEY `fk_grn_payment_methods1_idx` (`payment_methods_pm_id`);

--
-- Indexes for table `grn_items`
--
ALTER TABLE `grn_items`
  ADD PRIMARY KEY (`grn_item_id`),
  ADD KEY `fk_grn_tems_grn1_idx` (`grn_grn_id`),
  ADD KEY `fk_grn_tems_model1_idx` (`model_model_id`),
  ADD KEY `fk_grn_items_stock1_idx` (`stock_stock_id`);

--
-- Indexes for table `invoice`
--
ALTER TABLE `invoice`
  ADD PRIMARY KEY (`inv_id`),
  ADD KEY `fk_invoice_vehicle1_idx` (`vehicle_vehi_id`),
  ADD KEY `fk_invoice_customer1_idx` (`customer_cus_id`),
  ADD KEY `fk_invoice_payment_methods1_idx` (`payment_methods_pm_id`),
  ADD KEY `fk_invoice_employee1_idx` (`employee_emp_id`),
  ADD KEY `fk_invoice_status1_idx` (`status_status_id`);

--
-- Indexes for table `invoice_has_service_type`
--
ALTER TABLE `invoice_has_service_type`
  ADD PRIMARY KEY (`invoice_has_service_type_id`),
  ADD KEY `fk_invoice_has_service_type_service_type1_idx` (`service_type_ser_type_id`),
  ADD KEY `fk_invoice_has_service_type_invoice1_idx` (`invoice_inv_id`);

--
-- Indexes for table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD PRIMARY KEY (`inv_item_id`),
  ADD KEY `fk_invoice_items_invoice1_idx` (`invoice_inv_id`),
  ADD KEY `fk_invoice_items_stock1_idx` (`stock_stock_id`);

--
-- Indexes for table `model`
--
ALTER TABLE `model`
  ADD PRIMARY KEY (`model_id`),
  ADD KEY `fk_model_company1_idx` (`company_company_id`);

--
-- Indexes for table `payment_methods`
--
ALTER TABLE `payment_methods`
  ADD PRIMARY KEY (`pm_id`);

--
-- Indexes for table `sales_reps`
--
ALTER TABLE `sales_reps`
  ADD PRIMARY KEY (`rep_id`),
  ADD KEY `fk_sales_reps_company1_idx` (`company_company_id`),
  ADD KEY `fk_sales_reps_status1_idx` (`status_status_id`);

--
-- Indexes for table `service_type`
--
ALTER TABLE `service_type`
  ADD PRIMARY KEY (`ser_type_id`),
  ADD KEY `fk_service_type_status1_idx` (`status_status_id`);

--
-- Indexes for table `service_type_price`
--
ALTER TABLE `service_type_price`
  ADD PRIMARY KEY (`ser_type_price_id`),
  ADD KEY `fk_service_type_price_service_type1_idx` (`service_type_ser_type_id`);

--
-- Indexes for table `status`
--
ALTER TABLE `status`
  ADD PRIMARY KEY (`status_id`);

--
-- Indexes for table `stock`
--
ALTER TABLE `stock`
  ADD PRIMARY KEY (`stock_id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`user_id`),
  ADD KEY `fk_user_user_type1_idx` (`user_type_user_type_id`),
  ADD KEY `fk_user_status1_idx` (`status_status_id`);

--
-- Indexes for table `user_type`
--
ALTER TABLE `user_type`
  ADD PRIMARY KEY (`user_type_id`);

--
-- Indexes for table `vehicle`
--
ALTER TABLE `vehicle`
  ADD PRIMARY KEY (`vehi_id`),
  ADD KEY `fk_vehicle_model1_idx` (`model_model_id`),
  ADD KEY `fk_vehicle_status1_idx` (`status_status_id`),
  ADD KEY `fk_vehicle_customer1_idx` (`customer_cus_id`);

--
-- Indexes for table `weekly_hours`
--
ALTER TABLE `weekly_hours`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `appointment_request`
--
ALTER TABLE `appointment_request`
  MODIFY `appointment_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `appointment_request_has_service_type`
--
ALTER TABLE `appointment_request_has_service_type`
  MODIFY `appointment_request_has_service_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `audit`
--
ALTER TABLE `audit`
  MODIFY `audit_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=56;

--
-- AUTO_INCREMENT for table `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT for table `company`
--
ALTER TABLE `company`
  MODIFY `company_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `company_type`
--
ALTER TABLE `company_type`
  MODIFY `company_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `customer`
--
ALTER TABLE `customer`
  MODIFY `cus_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `damage_return`
--
ALTER TABLE `damage_return`
  MODIFY `dmg_return_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `damage_return_item`
--
ALTER TABLE `damage_return_item`
  MODIFY `dmg_return_item_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `employee`
--
ALTER TABLE `employee`
  MODIFY `emp_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `grn`
--
ALTER TABLE `grn`
  MODIFY `grn_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `grn_items`
--
ALTER TABLE `grn_items`
  MODIFY `grn_item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `invoice`
--
ALTER TABLE `invoice`
  MODIFY `inv_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `invoice_has_service_type`
--
ALTER TABLE `invoice_has_service_type`
  MODIFY `invoice_has_service_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `invoice_items`
--
ALTER TABLE `invoice_items`
  MODIFY `inv_item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `model`
--
ALTER TABLE `model`
  MODIFY `model_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `payment_methods`
--
ALTER TABLE `payment_methods`
  MODIFY `pm_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `sales_reps`
--
ALTER TABLE `sales_reps`
  MODIFY `rep_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `service_type`
--
ALTER TABLE `service_type`
  MODIFY `ser_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `service_type_price`
--
ALTER TABLE `service_type_price`
  MODIFY `ser_type_price_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `status`
--
ALTER TABLE `status`
  MODIFY `status_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `stock`
--
ALTER TABLE `stock`
  MODIFY `stock_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `user_type`
--
ALTER TABLE `user_type`
  MODIFY `user_type_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `vehicle`
--
ALTER TABLE `vehicle`
  MODIFY `vehi_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `weekly_hours`
--
ALTER TABLE `weekly_hours`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointment_request_has_service_type`
--
ALTER TABLE `appointment_request_has_service_type`
  ADD CONSTRAINT `fk_appointment_request_has_service_type_appointment_request1` FOREIGN KEY (`appointment_request_appointment_id`) REFERENCES `appointment_request` (`appointment_id`),
  ADD CONSTRAINT `fk_appointment_request_has_service_type_service_type1` FOREIGN KEY (`service_type_ser_type_id`) REFERENCES `service_type` (`ser_type_id`);

--
-- Constraints for table `audit`
--
ALTER TABLE `audit`
  ADD CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_user_id`) REFERENCES `user` (`user_id`);

--
-- Constraints for table `company`
--
ALTER TABLE `company`
  ADD CONSTRAINT `fk_company_company_type1` FOREIGN KEY (`company_type_company_type_id`) REFERENCES `company_type` (`company_type_id`),
  ADD CONSTRAINT `fk_company_status1` FOREIGN KEY (`status_status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `damage_return`
--
ALTER TABLE `damage_return`
  ADD CONSTRAINT `fk_damage_return_invoice1` FOREIGN KEY (`invoice_inv_id`) REFERENCES `invoice` (`inv_id`);

--
-- Constraints for table `damage_return_item`
--
ALTER TABLE `damage_return_item`
  ADD CONSTRAINT `fk_damage_return_item_damage_return1` FOREIGN KEY (`damage_return_dmg_return_id`) REFERENCES `damage_return` (`dmg_return_id`),
  ADD CONSTRAINT `fk_damage_return_item_invoice_items1` FOREIGN KEY (`invoice_items_inv_item_id`) REFERENCES `invoice_items` (`inv_item_id`);

--
-- Constraints for table `employee`
--
ALTER TABLE `employee`
  ADD CONSTRAINT `fk_employee_status1` FOREIGN KEY (`status_status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `grn`
--
ALTER TABLE `grn`
  ADD CONSTRAINT `fk_grn_payment_methods1` FOREIGN KEY (`payment_methods_pm_id`) REFERENCES `payment_methods` (`pm_id`),
  ADD CONSTRAINT `fk_grn_sales_reps1` FOREIGN KEY (`sales_reps_rep_id`) REFERENCES `sales_reps` (`rep_id`);

--
-- Constraints for table `grn_items`
--
ALTER TABLE `grn_items`
  ADD CONSTRAINT `fk_grn_items_stock1` FOREIGN KEY (`stock_stock_id`) REFERENCES `stock` (`stock_id`),
  ADD CONSTRAINT `fk_grn_tems_grn1` FOREIGN KEY (`grn_grn_id`) REFERENCES `grn` (`grn_id`),
  ADD CONSTRAINT `fk_grn_tems_model1` FOREIGN KEY (`model_model_id`) REFERENCES `model` (`model_id`);

--
-- Constraints for table `invoice`
--
ALTER TABLE `invoice`
  ADD CONSTRAINT `fk_invoice_customer1` FOREIGN KEY (`customer_cus_id`) REFERENCES `customer` (`cus_id`),
  ADD CONSTRAINT `fk_invoice_employee1` FOREIGN KEY (`employee_emp_id`) REFERENCES `employee` (`emp_id`),
  ADD CONSTRAINT `fk_invoice_payment_methods1` FOREIGN KEY (`payment_methods_pm_id`) REFERENCES `payment_methods` (`pm_id`),
  ADD CONSTRAINT `fk_invoice_status1` FOREIGN KEY (`status_status_id`) REFERENCES `status` (`status_id`),
  ADD CONSTRAINT `fk_invoice_vehicle1` FOREIGN KEY (`vehicle_vehi_id`) REFERENCES `vehicle` (`vehi_id`);

--
-- Constraints for table `invoice_has_service_type`
--
ALTER TABLE `invoice_has_service_type`
  ADD CONSTRAINT `fk_invoice_has_service_type_invoice1` FOREIGN KEY (`invoice_inv_id`) REFERENCES `invoice` (`inv_id`),
  ADD CONSTRAINT `fk_invoice_has_service_type_service_type1` FOREIGN KEY (`service_type_ser_type_id`) REFERENCES `service_type` (`ser_type_id`);

--
-- Constraints for table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD CONSTRAINT `fk_invoice_items_invoice1` FOREIGN KEY (`invoice_inv_id`) REFERENCES `invoice` (`inv_id`),
  ADD CONSTRAINT `fk_invoice_items_stock1` FOREIGN KEY (`stock_stock_id`) REFERENCES `stock` (`stock_id`);

--
-- Constraints for table `model`
--
ALTER TABLE `model`
  ADD CONSTRAINT `fk_model_company1` FOREIGN KEY (`company_company_id`) REFERENCES `company` (`company_id`);

--
-- Constraints for table `sales_reps`
--
ALTER TABLE `sales_reps`
  ADD CONSTRAINT `fk_sales_reps_company1` FOREIGN KEY (`company_company_id`) REFERENCES `company` (`company_id`),
  ADD CONSTRAINT `fk_sales_reps_status1` FOREIGN KEY (`status_status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `service_type`
--
ALTER TABLE `service_type`
  ADD CONSTRAINT `fk_service_type_status1` FOREIGN KEY (`status_status_id`) REFERENCES `status` (`status_id`);

--
-- Constraints for table `service_type_price`
--
ALTER TABLE `service_type_price`
  ADD CONSTRAINT `fk_service_type_price_service_type1` FOREIGN KEY (`service_type_ser_type_id`) REFERENCES `service_type` (`ser_type_id`);

--
-- Constraints for table `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `fk_user_status1` FOREIGN KEY (`status_status_id`) REFERENCES `status` (`status_id`),
  ADD CONSTRAINT `fk_user_user_type1` FOREIGN KEY (`user_type_user_type_id`) REFERENCES `user_type` (`user_type_id`);

--
-- Constraints for table `vehicle`
--
ALTER TABLE `vehicle`
  ADD CONSTRAINT `fk_vehicle_customer1` FOREIGN KEY (`customer_cus_id`) REFERENCES `customer` (`cus_id`),
  ADD CONSTRAINT `fk_vehicle_model1` FOREIGN KEY (`model_model_id`) REFERENCES `model` (`model_id`),
  ADD CONSTRAINT `fk_vehicle_status1` FOREIGN KEY (`status_status_id`) REFERENCES `status` (`status_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
