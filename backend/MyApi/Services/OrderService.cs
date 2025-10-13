using MyApi.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MyApi.Data;
using System;

namespace MyApi.Services
{
    // ✅ DTO for creating orders
    public class OrderDto
    {
        public int Quantity { get; set; }
        public string Address { get; set; }
        public string MobileNumber { get; set; }
        public string? CurrentLocation { get; set; }
        public int UserId { get; set; }
        public int ProductId { get; set; }
    }

    public interface IOrderService
    {
        Task<Order> CreateOrderAsync(OrderDto orderDto);
        Task<IEnumerable<Order>> GetOrdersByUserAsync(int userId);
        Task<Order?> GetOrderByIdAsync(int id);
        Task<Order?> UpdateOrderStatusAsync(int id, string newStatus);
    }

    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;

        public OrderService(AppDbContext context)
        {
            _context = context;
        }

        // ✅ Create a new order
        public async Task<Order> CreateOrderAsync(OrderDto orderDto)
        {
            var product = await _context.Products.FindAsync(orderDto.ProductId);
            if (product == null)
                throw new KeyNotFoundException("Product not found");

            var user = await _context.Users.FindAsync(orderDto.UserId);
            if (user == null)
                throw new KeyNotFoundException("User not found");

            var order = new Order
            {
                Quantity = orderDto.Quantity,
                Address = orderDto.Address,
                MobileNumber = orderDto.MobileNumber,
                CurrentLocation = orderDto.CurrentLocation,
                UserId = orderDto.UserId,
                ProductId = orderDto.ProductId,
                TotalPrice = Math.Round((decimal)(product.Price * orderDto.Quantity), 2),
                Status = "Preparing", // 🟢 Default initial status
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // Include related entities before returning
            await _context.Entry(order).Reference(o => o.Product).LoadAsync();
            await _context.Entry(order).Reference(o => o.User).LoadAsync();

            return order;
        }

        // ✅ Get all orders for a specific user (with Product & User)
        public async Task<IEnumerable<Order>> GetOrdersByUserAsync(int userId)
        {
            return await _context.Orders
                .Include(o => o.Product)
                .Include(o => o.User)
                .Where(o => o.UserId == userId)
                .ToListAsync();
        }

        // ✅ Get a single order by ID (with related Product & User)
        public async Task<Order?> GetOrderByIdAsync(int id)
        {
            return await _context.Orders
                .Include(o => o.Product)
                .Include(o => o.User)
                .FirstOrDefaultAsync(o => o.Id == id);
        }

        // ✅ Update order status (e.g. Preparing → Out for Delivery → Delivered)
        public async Task<Order?> UpdateOrderStatusAsync(int id, string newStatus)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null)
                return null;

            // Allow only specific statuses
            var validStatuses = new[] { "Preparing", "Out for Delivery", "Delivered" };
            if (!validStatuses.Contains(newStatus))
                throw new ArgumentException("Invalid order status");

            order.Status = newStatus;
            await _context.SaveChangesAsync();

            // Load product and user before returning
            await _context.Entry(order).Reference(o => o.Product).LoadAsync();
            await _context.Entry(order).Reference(o => o.User).LoadAsync();

            return order;
        }
    }
}
