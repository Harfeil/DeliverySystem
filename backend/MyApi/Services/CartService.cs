using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using MyApi.Models;
using MyApi.Data;

namespace MyApi.Services
{
    public class CartService
    {
        private readonly AppDbContext _context;

        public CartService(AppDbContext context)
        {
            _context = context;
        }

        // ✅ Return cart items with product details
        public async Task<IEnumerable<CartWithProductDto>> GetCartsAsync(int userId)
        {
            var carts = await _context.Carts
                .Where(c => c.UserId == userId)
                .Include(c => c.Product)
                .AsNoTracking()
                .ToListAsync();

            var cartDtos = carts.Select(c => new CartWithProductDto
            {
                CartId = c.Id,
                ProductId = c.ProductId,
                ProductTitle = c.Product?.Title ?? "Unknown",
                ProductPrice = c.Product != null ? (decimal)c.Product.Price : 0m, // ✅ cast to decimal
                ProductImage = c.Product?.Image ?? string.Empty,
                Quantity = c.Quantity,
                TotalPrice = (decimal)c.TotalPrice // ✅ ensure decimal type
            }).ToList();

            return cartDtos;
        }

        // ✅ Add a product to cart
        public async Task<Cart> AddToCartAsync(Cart cart)
        {
            var existingCart = await _context.Carts
                .FirstOrDefaultAsync(c => c.ProductId == cart.ProductId && c.UserId == cart.UserId);

            if (existingCart != null)
            {
                // ✅ Ensure all math uses decimal safely
                decimal existingTotal = (decimal)existingCart.TotalPrice;
                decimal addedTotal = (decimal)cart.TotalPrice;
                decimal pricePerUnit = addedTotal / cart.Quantity;

                existingCart.Quantity += cart.Quantity;
                existingCart.TotalPrice = (decimal)(existingCart.Quantity * pricePerUnit);
            }
            else
            {
                await _context.Carts.AddAsync(cart);
            }

            await _context.SaveChangesAsync();
            return existingCart ?? cart;
        }

        // ✅ Remove a product from cart
        public async Task<bool> RemoveFromCartAsync(int cartId)
        {
            var cart = await _context.Carts.FindAsync(cartId);
            if (cart == null)
                return false;

            _context.Carts.Remove(cart);
            await _context.SaveChangesAsync();
            return true;
        }

        // ✅ Clear all carts for a user
        public async Task ClearCartAsync(int userId)
        {
            var carts = await _context.Carts
                .Where(c => c.UserId == userId)
                .ToListAsync();

            if (carts.Any())
            {
                _context.Carts.RemoveRange(carts);
                await _context.SaveChangesAsync();
            }
        }
    }

    // ✅ DTO to return cart with product details
    public class CartWithProductDto
    {
        public int CartId { get; set; }
        public int ProductId { get; set; }
        public string ProductTitle { get; set; } = string.Empty;
        public decimal ProductPrice { get; set; }
        public string ProductImage { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal TotalPrice { get; set; }
    }
}
