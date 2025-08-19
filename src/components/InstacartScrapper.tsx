import { useState, useMemo, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'


interface Item {
  Name: string;
  Price: string;
  "Size/Weight": string;
}

interface Category {
  Category: string;
  Items: Item[];
}

export default function InstaCartScraper() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState('');

  useEffect(() => {
    fetch('/src/assets/instacart_data.json')
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

  const filteredCategories = useMemo(() => {
  return categories
    .filter((category) =>
      category.Category.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter((category) =>
  selectedCategories.length > 0
    ? selectedCategories.includes(category.Category)
    : true
)
    .map((category) => ({
      ...category,
      Items: category.Items.filter((item) => {
        const priceValue = parseFloat(item.Price.replace(/[^0-9.]/g, '')) || 0;
        switch (selectedPriceRange) {
  case 'under5':
    return priceValue < 5;
  case '5to20':
    return priceValue >= 5 && priceValue <= 20;
  case '20to50':
    return priceValue > 20 && priceValue <= 50;
  case '50to100':
    return priceValue > 50 && priceValue <= 100;
  case '100to500':
    return priceValue > 100 && priceValue <= 500;
  case 'above500':
    return priceValue > 500;
  default:
    return true;
}
      }),
    }))
    .filter((category) => category.Items.length > 0);
}, [searchQuery, selectedCategories, selectedPriceRange, categories]);

  return (
    <div className="min-h-screen bg-backColor p-4 sm:p-6 lg:p-8"> 
      <header className="text-center mb-8">
        <h1 className="text-5xl font-bold  font-groteskBold text-instaGreen mb-2">InstaCart Scraper</h1>
        <h2 className="text-3xl text-gray-700 mt-2 font-semibold font-groteskBold ">Current Store:  ALDI</h2>
      </header>

      <div className="max-w-2xl mx-auto mb-8 font-grotesk">
  {/* Search Input */}
  <Input
    type="text"
    placeholder="Search categories..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-gray-400 focus:border-instaGreen font-grotesk bg-white"
  />

  {/* Filter Controls Row */}
  <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-3">
    {/* Category Multi-Select */}
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full sm:w-auto font-grotesk bg-white border-gray-300 text-gray-500"
        >
          {selectedCategories.length > 0
            ? `${selectedCategories.length} Categories`
            : 'Filter by Category'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 font-grotesk bg-white border">
        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
          {Array.from(new Set(categories.map(c => c.Category))).map((cat) => (
            <label key={cat} className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={selectedCategories.includes(cat)}
                onCheckedChange={(checked) => {
                  setSelectedCategories((prev) =>
                    checked
                      ? [...prev, cat]
                      : prev.filter((c) => c !== cat)
                  );
                }}
              />
              <span className="text-sm">{cat}</span>
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>

    {/* Price Filter */}
    <Select
      onValueChange={setSelectedPriceRange}
      value={selectedPriceRange}
    >
      <SelectTrigger className="w-full sm:w-48 font-grotesk bg-white border-gray-300">
        <SelectValue placeholder="Filter by Price" />
      </SelectTrigger>
      <SelectContent className="font-grotesk bg-white">
        <SelectItem value="under5">Under $5</SelectItem>
        <SelectItem value="5to20">$5 - $20</SelectItem>
        <SelectItem value="20to50">$20 - $50</SelectItem>
        <SelectItem value="50to100">$50 - $100</SelectItem>
        <SelectItem value="100to500">$100 - $500</SelectItem>
        <SelectItem value="above500">Above $500</SelectItem>
      </SelectContent>
    </Select>

    {/* Reset Button */}
    <Button
      variant="ghost"
      className="w-full sm:w-auto font-grotesk bg-green-100 text-gray-700 hover:text-instaGreen border border-gray-300"
      onClick={() => {
        setSelectedCategories([]);
        setSelectedPriceRange('');
      }}
    >
      Reset Filters
    </Button>
  </div>
</div>




      <main className="max-w-4xl mx-auto font-grotesk">
        {filteredCategories.length === 0 && (
          <p className="text-center text-gray-600 text-lg">No categories found matching your search.</p>
        )}
        {filteredCategories.map((categoryData) => (
          <section key={categoryData.Category} className="mb-18">
            <h2 className="text-4xl font-semibold text-darkInstaGreen mb-6 border-b pb-2">{categoryData.Category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoryData.Items.map((item, index) => (
                <ItemCard key={index} item={item} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

interface ItemCardProps {
  item: Item;
}

function ItemCard({ item }: ItemCardProps) {
  return (
    <Card className="w-full shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium text-gray-900">{item.Name}</CardTitle>
        <CardDescription className="text-sm text-gray-600">{item["Size/Weight"]}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-xl font-bold text-gray-800">${parseFloat(item.Price.replace(/[^0-9.]/g, '')).toString()}</p>
      </CardContent>
    </Card>
  );
}