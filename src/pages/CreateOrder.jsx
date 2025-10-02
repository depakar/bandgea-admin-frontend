import React, { useState } from "react";
import api from "../api/axios";

export default function CreateOrder() {
  const [formData, setFormData] = useState({
    clientEmail: "",
    clientName: "",
    clientPhone: "",
    serviceType: "",
    product: "",
    quantity: "",
    targetShipDate: "",
    expectedDeliveryDate: "",
    deliveryLocation: "",
    manufacturingCompany: "",
    manufacturingLocation: "",
    manufacturingContact: "",
  });

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailChange = async (e) => {
    const email = e.target.value;
    setFormData((prev) => ({ ...prev, clientEmail: email }));

    if (email.includes("@")) {
      try {
        const { data } = await api.get(`/admin/orders/client-by-email?email=${email}`);
        setFormData((prev) => ({ ...prev, clientName: data.name, clientPhone: data.phone }));
      } catch {
        setFormData((prev) => ({ ...prev, clientName: "", clientPhone: "" }));
      }
    }
  };

  const handlePhoneChange = async (e) => {
    const phone = e.target.value;
    setFormData((prev) => ({ ...prev, clientPhone: phone }));

    if (phone.length >= 5) {
      try {
        const { data } = await api.get(`/admin/orders/client-by-phone?phone=${phone}`);
        setFormData((prev) => ({ ...prev, clientName: data.name, clientEmail: data.email }));
      } catch {
        setFormData((prev) => ({ ...prev, clientName: "", clientEmail: "" }));
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilesChange = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(f => f.size > 0);
    setFiles(selectedFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const mandatoryFields = [
      "clientName",
      "clientEmail",
      "clientPhone",
      "serviceType",
      "product",
      "quantity",
      "deliveryLocation",
      "manufacturingCompany",
      "manufacturingLocation",
      "manufacturingContact",
    ];

    const emptyFields = mandatoryFields.filter((f) => !formData[f]?.trim());
    if (emptyFields.length) {
      setError(`Please fill in: ${emptyFields.join(", ")}`);
      setLoading(false);
      return;
    }

    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([key, val]) => fd.append(key, val));
      files.forEach((file) => fd.append("files", file));

      await api.post("/admin/orders", fd, { headers: { "Content-Type": "multipart/form-data" } });
      alert("Order created successfully");

      setFormData({
        clientEmail: "",
        clientName: "",
        clientPhone: "",
        serviceType: "",
        product: "",
        quantity: "",
        targetShipDate: "",
        expectedDeliveryDate: "",
        deliveryLocation: "",
        manufacturingCompany: "",
        manufacturingLocation: "",
        manufacturingContact: "",
      });
      setFiles([]);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Error creating order");
    } finally {
      setLoading(false);
    }
  };

  const renderField = (label, name, type = "text", required = false, valueHandler = handleChange) => (
    <div className="flex items-center gap-4">
      <label className="w-48 font-semibold">{label}{required && <span className="text-red-500">*</span>}:</label>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={valueHandler}
        className="flex-1 border p-2 rounded"
      />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow rounded space-y-6">
      <h2 className="text-2xl font-bold mb-4">Create Order</h2>
      {error && <p className="text-red-500">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
        <h3 className="font-semibold text-lg">Client Details</h3>
        {renderField("Client Email", "clientEmail", "email", true, handleEmailChange)}
        {renderField("Client Name", "clientName", "text", true)}
        {renderField("Client Phone", "clientPhone", "text", true, handlePhoneChange)}

        <h3 className="font-semibold text-lg mt-4">Order Details</h3>
        {renderField("Service Type", "serviceType", "text", true)}
        {renderField("Product", "product", "text", true)}
        {renderField("Quantity", "quantity", "number", true)}
        {renderField("Delivery Location", "deliveryLocation", "text", true)}

        <h3 className="font-semibold text-lg mt-4">Manufacturing Details</h3>
        {renderField("Manufacturing Company", "manufacturingCompany", "text", true)}
        {renderField("Manufacturing Location", "manufacturingLocation", "text", true)}
        {renderField("Manufacturing Contact", "manufacturingContact", "text", true)}

        <h3 className="font-semibold text-lg mt-4">Dates (Optional)</h3>
        {renderField("Target Ship Date", "targetShipDate", "date")}
        {renderField("Expected Delivery Date", "expectedDeliveryDate", "date")}

        <h3 className="font-semibold text-lg mt-4">Attach Files</h3>
        <input type="file" multiple onChange={handleFilesChange} />
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {files.map((file, idx) => (
              <div key={idx} className="border p-1 text-sm">{file.name}</div>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 mt-4"
        >
          {loading ? "Creating..." : "Create Order"}
        </button>
      </form>
    </div>
  );
}
