using Microsoft.AspNetCore.Mvc;
using System.Linq; // ✅ Add this for Count() and LINQ extensions
using System.Threading.Tasks;
using MyApi.Models;
using MyApi.Services;

namespace MyApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CartController : ControllerBase
    {
        private readonly CartService _cartService;

        public CartController(CartService cartService)
        {
            _cartService = cartService;
        }

        // 🔹 GET: api/cart/{userId}
        [HttpGet("{userId}")]
        public async Task<IActionResult> GetCart(int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "Invalid user ID." });

            var carts = await _cartService.GetCartsAsync(userId);

            // ✅ FIXED: use Count() instead of Count property
            if (carts == null || !carts.Any())
                return Ok(new { message = "No items found in cart.", items = new object[0] });

            return Ok(carts);
        }

        // 🔹 POST: api/cart/add
        [HttpPost("add")]
        public async Task<IActionResult> AddToCart([FromBody] Cart cart)
        {
            if (cart == null)
                return BadRequest(new { message = "Cart data is required." });

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var added = await _cartService.AddToCartAsync(cart);

            if (added == null)
                return StatusCode(500, new { message = "Failed to add item to cart." });

            return Ok(new
            {
                message = "Item added successfully.",
                data = added
            });
        }

        // 🔹 DELETE: api/cart/{cartId}
        [HttpDelete("{cartId}")]
        public async Task<IActionResult> RemoveFromCart(int cartId)
        {
            if (cartId <= 0)
                return BadRequest(new { message = "Invalid cart ID." });

            var success = await _cartService.RemoveFromCartAsync(cartId);
            if (!success)
                return NotFound(new { message = $"Cart item with ID {cartId} not found." });

            return Ok(new { message = "Item removed from cart successfully." });
        }

        // 🔹 DELETE: api/cart/clear/{userId}
        [HttpDelete("clear/{userId}")]
        public async Task<IActionResult> ClearCart(int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "Invalid user ID." });

            await _cartService.ClearCartAsync(userId);
            return Ok(new { message = "All items cleared from cart." });
        }
    }
}
