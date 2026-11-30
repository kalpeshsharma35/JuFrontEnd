import { useParams, useNavigate } from "react-router-dom";

const HostIncomeDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Dummy history, replace with API later
  const incomeHistory = [
    { date: "2025-08-01", amount: 500, type: "Call" },
    { date: "2025-08-02", amount: 1200, type: "Gift" },
    { date: "2025-08-05", amount: 300, type: "Call" },
  ];

  return (
    <div className="p-4 text-white bg-gradient-to-b from-pink-600 to-orange-500 min-h-screen">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 px-3 py-1 bg-white text-pink-600 rounded-lg"
      >
        ⬅ Back
      </button>

      <h2 className="text-xl font-bold mb-4">Host #{id} Income History</h2>

      <div className="space-y-3">
        {incomeHistory.map((item, index) => (
          <div
            key={index}
            className="bg-white/10 p-4 rounded-xl shadow flex justify-between"
          >
            <p>{item.date}</p>
            <p>{item.type}</p>
            <p>₹{item.amount}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HostIncomeDetails;
