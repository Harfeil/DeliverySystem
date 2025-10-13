using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using MyApi.Models;
using MyApi.Services;

namespace MyApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ShopController : ControllerBase
    {
        private readonly ShopService _shopService;

        public ShopController(ShopService shopService)
        {
            _shopService = shopService;
        }

        // 🟩 GET: api/shop
        [HttpGet]
        public async Task<IActionResult> GetAllShops()
        {
            var shops = await _shopService.GetAllShopsAsync();
            return Ok(shops);
        }

        // 🟩 GET: api/shop/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetShopById(int id)
        {
            var shop = await _shopService.GetShopByIdAsync(id);
            if (shop == null)
                return NotFound(new { message = "Shop not found." });

            return Ok(shop);
        }

        // 🟩 GET: api/shop/user/{userId}
        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetShopsByUser(int userId)
        {
            var shops = await _shopService.GetShopsByUserAsync(userId);
            return Ok(shops);
        }

        // 🟩 POST: api/shop
        [HttpPost]
        public async Task<IActionResult> CreateShop([FromBody] Shop shop)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var createdShop = await _shopService.CreateShopAsync(shop);
            return CreatedAtAction(nameof(GetShopById), new { id = createdShop.Id }, createdShop);
        }

        // 🟩 PUT: api/shop/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateShop(int id, [FromBody] Shop shop)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            shop.Id = id;
            var updatedShop = await _shopService.UpdateShopAsync(shop);

            if (updatedShop == null)
                return NotFound(new { message = "Shop not found." });

            return Ok(updatedShop);
        }

        // 🟥 DELETE: api/shop/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteShop(int id)
        {
            var deleted = await _shopService.DeleteShopAsync(id);

            if (!deleted)
                return NotFound(new { message = "Shop not found." });

            return NoContent();
        }
    }
}
