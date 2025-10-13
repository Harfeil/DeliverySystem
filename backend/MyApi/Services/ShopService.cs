using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using MyApi.Data;
using MyApi.Models;

namespace MyApi.Services
{
    public class ShopService
    {
        private readonly AppDbContext _context;

        public ShopService(AppDbContext context)
        {
            _context = context;
        }

        // 🟩 Get all shops
        public async Task<IEnumerable<Shop>> GetAllShopsAsync()
        {
            return await _context.Shops.AsNoTracking().ToListAsync();
        }

        // 🟩 Get all shops by user ID
        public async Task<IEnumerable<Shop>> GetShopsByUserAsync(int userId)
        {
            // ✅ use EF.Property to avoid any possible method/property name conflict
            return await _context.Shops
                .Where(s => EF.Property<int>(s, "UserId") == userId)
                .AsNoTracking()
                .ToListAsync();
        }

        // 🟩 Get a shop by ID
        public async Task<Shop?> GetShopByIdAsync(int id)
        {
            return await _context.Shops
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Id == id);
        }

        // 🟩 Create a new shop
        public async Task<Shop> CreateShopAsync(Shop shop)
        {
            await _context.Shops.AddAsync(shop);
            await _context.SaveChangesAsync();
            return shop;
        }

        // 🟩 Update an existing shop
        public async Task<Shop?> UpdateShopAsync(Shop updatedShop)
        {
            var existingShop = await _context.Shops.FindAsync(updatedShop.Id);
            if (existingShop == null)
                return null;

            existingShop.Name = updatedShop.Name;
            existingShop.UserId = updatedShop.UserId;

            await _context.SaveChangesAsync();
            return existingShop;
        }

        // 🟥 Delete a shop
        public async Task<bool> DeleteShopAsync(int id)
        {
            var shop = await _context.Shops.FindAsync(id);
            if (shop == null)
                return false;

            _context.Shops.Remove(shop);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
