
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShoppingBag, PlusCircle } from "lucide-react";
import api from "../services/api";

function CreateOrder() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [stores, setStores] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [storeId, setStoreId] = useState("");
  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchFormData = async () => {
      try {
        const [customersRes, storesRes] = await Promise.all([
          api.get("/customers"),
          api.get("/stores")
        ]);

        setCustomers(customersRes.data.customers || []);
        setStores(storesRes.data.stores || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load customers and stores."
        );
      } finally {
        setFetching(false);
      }
    };

    fetchFormData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!customerId || !storeId || !amount) {
      setError("Please fill in all fields.");
      return;
    }

    if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      setError("Please enter a valid positive order amount.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/orders", {
        customer_id: Number(customerId),
        store_id: Number(storeId),
        amount: Number(amount)
      });

      setSuccess(
        `Order #${response.data.order?.id || response.data.id || "created"} created successfully!`
      );

      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="create-order-page">Loading form data...</div>;
  }

  return (
    <div className="create-order-page">
      <div className="create-order-header">
        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <h1>Create New Order</h1>
        <p>Add a new customer delivery order to BeRAM AeroFlow.</p>
      </div>

      <form className="create-order-form" onSubmit={handleSubmit}>
        <div className="form-title">
          <ShoppingBag size={23} />
          <h2>Order Details</h2>
        </div>

        <div className="form-group">
          <label htmlFor="customer">Select Customer</label>

          <select
            id="customer"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            required
          >
            <option value="">Choose a customer</option>

            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name} - {customer.phone}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="store">Select Store</label>

          <select
            id="store"
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            required
          >
            <option value="">Choose a store</option>

            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="amount">Order Amount (₹)</label>

          <input
            id="amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter order amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <button
          type="submit"
          className="create-order-button"
          disabled={loading}
        >
          <PlusCircle size={19} />
          {loading ? "Creating Order..." : "Create Order"}
        </button>
      </form>
    </div>
  );
}

export default CreateOrder;
