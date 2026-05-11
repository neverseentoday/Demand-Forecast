# Multi-Agent Demand Forecasting Dashboard

An intelligent, agent-driven demand forecasting platform built to bridge the gap between statistical models and real-world market signals. This dashboard provides a transparent, evidence-backed forecasting workflow powered by a multi-agent backend architecture.

## 🚀 Key Features

- **36-Month Unified Timeline**: Seamless visualization of 33 months of historical data merged with 2+ months of forecasted demand.
- **Agentic Insights**: 
    - **Regressor Agent**: Analyzes external signals (competitor pricing, weather, social trends) to explain demand spikes and dips.
    - **Interactive Anomaly Detection**: Detailed tooltips on the sales chart reveal the "Why" behind every statistical anomaly, including specific reasons, deviation percentages, and Z-scores.
- **Strategic Workflow**:
    1. **Status Quo**: Baseline performance review and historical trend analysis.
       <img width="1917" height="981" alt="image" src="https://github.com/user-attachments/assets/249711fc-c46d-4606-9c99-428ea4506385" />

    3. **Regressor**: Examination of external drivers and quantified evidence.
       <img width="1917" height="977" alt="image" src="https://github.com/user-attachments/assets/d8ef3f19-f197-422e-8889-c92d58edd661" />

    5. **Diagnosis**: Root cause analysis of historical deviations.
       <img width="1917" height="977" alt="image" src="https://github.com/user-attachments/assets/b754a899-7220-45fc-9b4c-5efc567e3b21" />

    7. **Adjustment**: Human-in-the-loop forecast overrides for specialized market knowledge.
       <img width="1917" height="977" alt="image" src="https://github.com/user-attachments/assets/3d7b3195-5684-4db4-a2ee-c2578e6bab5c" />

- **Dynamic Filtering**: Multi-dimensional filtering by SKU, Channel, City, and Distributor with cascading options.

## 🛠 Tech Stack

- **Frontend**: React 19, Vite, Recharts, PapaParse, Lucide React.
- **Backend**: FastAPI (SageMaker hosted), Python.
- **Styling**: Vanilla CSS with a premium glassmorphism aesthetic.

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd Demand-forecasting-UI
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment:
   Ensure the `NGROK_URL` in the components points to the active SageMaker backend instance.

4. Run the development server:
   ```bash
   npm run dev
   ```

## 📂 Project Structure

- `src/components/Steps/`: Core workflow components (StatusQuo, Regressor, etc.).
- `src/components/Charts/`: Custom Recharts implementations (DriverSalesChart).
- `public/data/`: Local fallback datasets (Note: Production uses API).

## 📄 License
Internal / Proprietary
