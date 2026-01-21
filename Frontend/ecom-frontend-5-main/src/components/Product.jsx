import { useNavigate, useParams } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import AppContext from "../Context/Context";
import axios from "../axios";

const Product = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, removeFromCart, refreshData } =
    useContext(AppContext);

  const [product, setProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    let imageObjectUrl;

    const fetchImage = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/product/${id}/image`,
          { responseType: "blob" }
        );

        if (response.data && response.data.size > 0) {
          imageObjectUrl = URL.createObjectURL(response.data);
          setImageUrl(imageObjectUrl);
        }
      } catch (err) {
        console.error("Error fetching image:", err);
      }
    };

    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8080/api/product/${id}`
        );
        setProduct(response.data);
        fetchImage(); // always try to load image
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };

    fetchProduct();

    return () => {
      if (imageObjectUrl) {
        URL.revokeObjectURL(imageObjectUrl);
      }
    };
  }, [id]);

  const deleteProduct = async () => {
    try {
      await axios.delete(`http://localhost:8080/api/product/${id}`);
      removeFromCart(id);
      refreshData();
      alert("Product deleted successfully");
      navigate("/");
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleEditClick = () => {
    navigate(`/product/update/${id}`);
  };

  const handleAddToCart = () => {
    addToCart(product);
    alert("Product added to cart");
  };

  if (!product) {
    return (
      <h2 className="text-center" style={{ padding: "10rem" }}>
        Loading...
      </h2>
    );
  }

  return (
    <div className="containers" style={{ display: "flex" }}>
      {/* IMAGE */}
      <img
        className="left-column-img"
        src={imageUrl}
        alt={product.imagename || "product"}
        style={{
          width: "50%",
          height: "auto",
          objectFit: "cover"
        }}
      />

      {/* DETAILS */}
      <div className="right-column" style={{ width: "50%" }}>
        <div className="product-description">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: "1.2rem", fontWeight: "lighter" }}>
              {product.category}
            </span>

            <div className="release-date">
              <h6>
                Listed :{" "}
                <i>{new Date(product.releaseDate).toLocaleDateString()}</i>
              </h6>
            </div>
          </div>

          <h1
            style={{
              fontSize: "2rem",
              marginBottom: "0.5rem",
              textTransform: "capitalize",
              letterSpacing: "1px"
            }}
          >
            {product.name}
          </h1>

          <i>{product.brand}</i>

          <p style={{ fontWeight: "bold", marginTop: "10px" }}>
            PRODUCT DESCRIPTION :
          </p>
          <p>{product.description}</p>
        </div>

        <div className="product-price">
          <span style={{ fontSize: "2rem", fontWeight: "bold" }}>
            {"$" + product.price}
          </span>

          <button
            onClick={handleAddToCart}
            disabled={!product.productAvailable}
            style={{
              padding: "1rem 2rem",
              fontSize: "1rem",
              backgroundColor: product.productAvailable ? "#007bff" : "#aaa",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: product.productAvailable ? "pointer" : "not-allowed",
              marginBottom: "1rem",
              display: "block"
            }}
          >
            {product.productAvailable ? "Add to cart" : "Out of Stock"}
          </button>

          <h6>
            Stock Available :{" "}
            <i style={{ color: "green", fontWeight: "bold" }}>
              {product.stockQuantity}
            </i>
          </h6>
        </div>

        <div className="update-button" style={{ display: "flex", gap: "1rem" }}>
          <button
            className="btn btn-primary"
            onClick={handleEditClick}
          >
            Update
          </button>

          <button
            className="btn btn-danger"
            onClick={deleteProduct}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default Product;
