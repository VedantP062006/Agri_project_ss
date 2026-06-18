export default function CartSidebar() {
  return (
    <div className="cart-sidebar" id="cartSidebar">
      <div className="cart-header">
        <h3>Your Cart</h3>
        <i className="fas fa-times close-cart" id="closeCart"></i>
      </div>
      <div className="cart-items" id="cartItems"></div>
      <div className="cart-footer">
        <div className="cart-total">
          <span>Total:</span>
          <span id="cartTotal">₹0</span>
        </div>
        <button className="btn-checkout">Checkout Now</button>
      </div>
    </div>
  );
}