import requests
import mysql.connector
from mysql.connector import Error

# MySQL connection settings
DB_HOST = 'localhost'
DB_USER = 'root'
DB_PASSWORD = ''
DB_NAME = 'delivery_db'

# Fetch products from FakeStore API
def fetch_products():
    url = "https://fakestoreapi.com/products"
    response = requests.get(url)
    response.raise_for_status()
    return response.json()  # Returns list of product dicts

# Insert product into MySQL (only if it doesn't exist)
def insert_product(cursor, product):
    sql = """
    INSERT IGNORE INTO products (Id, Title, Price, Description, Category, Image)
    VALUES (%s, %s, %s, %s, %s, %s)
    """
    cursor.execute(sql, (
        product['id'],
        product['title'],
        product['price'],
        product['description'],
        product['category'],
        product['image']
    ))

def main():
    
    try:
        connection = mysql.connector.connect(
            host="localhost",
            user="root",
            password="",
            database="delivery_db"
        )
        if connection.is_connected():
            print("Connected to MySQL")

            products = fetch_products()
            cursor = connection.cursor()

            for product in products:
                insert_product(cursor, product)

            connection.commit()
            print(f"Inserted {len(products)} products (existing ones skipped) successfully!")

    except Error as e:
        print("Error while connecting to MySQL", e)
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()
            print("MySQL connection closed")

if __name__ == "__main__":
    main()
