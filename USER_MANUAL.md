# FastFare WMS - User Manual

Welcome to **FastFare WMS** (Warehouse Management System). This comprehensive guide will help you navigate and utilize the powerful features of your logistics platform.

---

## 📚 Table of Contents
1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [Inventory Management](#inventory-management)
4. [Inbound & Receiving](#inbound--receiving)
5. [Fleet Management](#fleet-management)
6. [Returns (RTD)](#returns-rtd)
7. [Reports & Analytics](#reports--analytics)
8. [Settings & Administration](#settings--administration)

---

## 1. Getting Started <a name="getting-started"></a>

### System Requirements
- **OS**: Windows 10/11
- **Network**: Stable internet connection required for syncing data.

### Logging In
1. Launch the **FastFare WMS** application.
2. Enter your **Email Address** and **Password**.
3. Click **Sign In**.
   - *Note: If you have 2FA enabled, enter the code sent to your registered device.*

---

## 2. Dashboard Overview <a name="dashboard-overview"></a>
The **Dashboard** is your command center, providing a real-time snapshot of warehouse operations.

### Key Metrics
- **Active Fleet**: Number of vehicles currently deployed and utilization percentage.
- **Active Trips**: Count of trips currently in transit.
- **Low Stock Items**: Items falling below the configured safety threshold (default: 20 units).
- **Pending Returns**: Number of unresolved Return to Depot (RTD) cases.

### Quick Actions
- **+ Dispatch New Vehicle**: Shortcut to the trip assignment screen.
- **+ Add Inventory Stock**: Quickly add new product SKUs to the system.
- **! Report Issue**: Log a delivery failure or vehicle breakdown.

---

## 3. Inventory Management <a name="inventory-management"></a>
Navigate to the **Inventory** tab to manage stock, locations, and fulfillment.

### Manage Items
- **Add Item**: Click **"+ Add Item"** to creates a new SKU. You must specify the Product Name, SKU, Category, Initial Stock, and Warehouse Location (Zone/Bin).
- **Search & Filter**: Use the top bar to search by Name or SKU. Click **Filter** to view specific categories (e.g., Electronics) or toggle **"Low Stock Only"**.
- **Export**: Click the **Download** icon to export the current inventory list to a CSV file.

### Stock Operations
- **Receive Stock**: Use the **"Receive Stock"** action to add quantity to existing SKUs.
- **Move Items**: Transfer stock between Zones (e.g., from Zone A to Zone B).
- **Print Labels**: Select items using the checkboxes and click **"Print Labels"** to generate barcode labels.

### Fulfillment Queue
The right-hand panel shows pending orders.
- **Pick Order**: Click **"Start Picking"** or **"View Details"** to see the items required for an order.
- **Complete**: Check off picked items and click **"Complete Picking"** to finalize the order.

---

## 4. Inbound & Receiving <a name="inbound--receiving"></a>
Manage incoming shipments from suppliers.

### Creating an ASN (Advanced Shipping Notice)
1. Click **"+ Create ASN"**.
2. Enter **Shipment ID**, **Provider/Supplier**, and **Expected Arrival Date**.
3. Add expected items by SKU and Quantity.
4. Click **Create ASN** to schedule the shipment.

### Receiving Shipments
1. In the "Expected / Active" tab, find the shipment.
2. Click **"Receive"** when the goods arrive.
3. Confirm the receipt to update your inventory levels automatically.

---

## 5. Fleet Management <a name="fleet-management"></a>
Control your logistics assets and personnel.

### Vehicles
- **Add Vehicle**: Enter Number Plate, Type (Truck, Van, Pickup), and Capacity (Tons).
- **Manage**: You can edit vehicle details or delete obsolete vehicles. Statuses include: *Active, Maintenance, In Transit*.

### Drivers
- **Add Driver**: Register new drivers with Name, Phone, and License Number.
- **Status**: Drivers can be marked as *Active* or *Inactive*.

### Dispatching Trips
1. Go to the **Active Trips** tab or click **"Dispatch Trip"**.
2. Select an available **Vehicle** and **Driver**.
3. Enter the **Destination**.
4. Click **Dispatch** to assign the trip.

---

## 6. Returns (RTD) <a name="returns-rtd"></a>
Manage "Return to Depot" cases efficiently.

### Reporting Issues
If a delivery fails, report it immediately:
1. Click **"Report New Issue"**.
2. Select a **Reason Code** (e.g., Customer Unavailable, Damaged Package, Wrong Address).
3. Add a description and submit.

### Resolving Returns
For "Reported" cases:
1. Click **"Resolve"** on the specific report.
2. Choose an action:
   - **Restock**: Returns item to inventory.
   - **Reschedule**: Schedules another delivery attempt.

---

## 7. Reports & Analytics <a name="reports--analytics"></a>
(Accessible via Inventory Management Sidebar -> Reports)
- Generate performance reports for Fleet Utilization, Inventory Turnover, and Delivery Success Rates.
- All reports can be exported to CSV for external analysis.

---

## 8. Settings & Administration <a name="settings--administration"></a>
Configure the software to match your operational needs.

### Company Profile
- Update Company Name, Admin Email, Address, and Timezone.

### Notification Preferences
- Toggle **Push Notifications** and **Email Alerts** for events like low stock or new returns.

### Warehouse Settings
- **Low Stock Threshold**: Set the minimum quantity before an item is flagged as "Low Stock" (default: 20).
- **Currency**: Set your preferred currency (INR, USD, EUR).
- **Data Retention**: Configure how long to keep historical logs (30-365 days).

### Security
- **Change Password**: Update your login credentials.
- **Two-Factor Authentication**: Enable for added account security.
- **Manage Users**:
    - **Add User**: Invite new team members (Operators, Managers) by email.
    - **Remove**: Revoke access for former employees.

---

**FastFare WMS** © 2026. All rights reserved.
For support, contact admin@fastfare.com.
