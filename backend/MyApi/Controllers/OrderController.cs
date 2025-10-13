using Microsoft.AspNetCore.Mvc;
using MyApi.Models;
using MyApi.Services;
using System.Threading.Tasks;
using System.Linq; // ✅ Needed if using Count() as a LINQ extension method

namespace MyApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly OrderService _orderService;

        public OrdersController(OrderService orderService)
        {
            _orderService = orderService;
        }

        // ✅ Create a new order
        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] OrderDto orderDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var order = await _orderService.CreateOrderAsync(orderDto);

            if (order == null)
                return BadRequest(new { message = "Failed to create order" });

            // Return the full order including related data (Product & User)
            var fullOrder = await _orderService.GetOrderByIdAsync(order.Id);

            return CreatedAtAction(nameof(GetOrderById), new { id = order.Id }, fullOrder);
        }

        // ✅ Get all orders for a specific user (with Product & User data)
        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetOrdersByUser(int userId)
        {
            var orders = await _orderService.GetOrdersByUserAsync(userId);

            // ✅ Safe null and empty check
            if (orders == null || !orders.Any())
                return NotFound(new { message = "No orders found for this user" });

            return Ok(orders);
        }

        // ✅ Get order by ID (with related data)
        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            var order = await _orderService.GetOrderByIdAsync(id);

            if (order == null)
                return NotFound(new { message = "Order not found" });

            return Ok(order);
        }
    }
}
