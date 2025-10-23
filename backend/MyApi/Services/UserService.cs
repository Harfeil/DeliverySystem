using MyApi.Models;
using MyApi.Data;
using System.Linq;
using Microsoft.Extensions.Logging;

namespace MyApi.Services
{
    public class UserService
    {
        private readonly AppDbContext _context;
        private readonly ILogger<UserService> _logger;

        public UserService(AppDbContext context, ILogger<UserService> logger)
        {
            _context = context;
            _logger = logger;
        }


        public User Register(string email, string password)
        {
            try
            {
                var user = new User { Email = email, Password = password };
                _context.Users.Add(user);
                int result = _context.SaveChanges();
                _logger.LogInformation($"User registered: {email}, SaveChanges result: {result}");
                return user;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error registering user: {email}");
                throw;
            }
        }

        public User Authenticate(string email, string password)
        {
            return _context.Users.FirstOrDefault(u => u.Email == email && u.Password == password);
        }

        public bool UserExists(string email)
        {
            return _context.Users.Any(u => u.Email == email);
        }
    }
}