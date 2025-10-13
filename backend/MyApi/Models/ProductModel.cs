using System.ComponentModel.DataAnnotations;

namespace MyApi.Models
{
    public class Product
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Title { get; set; }

        [Required]
        public double Price { get; set; }

        public string Image { get; set; }

        public string Description { get; set; }

        public string Category { get; set; }
    }
}
