import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, School, Users, CheckCircle, ArrowRight, Star, MapPin, Shield } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'

export default function Home() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  // Mock featured schools data
  const featuredSchools = [
    {
      id: '1',
      name: 'Sunshine International School',
      type: 'International School',
      city: 'Tashkent',
      district: 'Yunusabad',
      rating: 4.8,
      students: 450,
      verified: true,
      image: '🏫',
    },
    {
      id: '2',
      name: 'Little Stars Kindergarten',
      type: 'Kindergarten',
      city: 'Tashkent',
      district: 'Chilanzar',
      rating: 4.9,
      students: 180,
      verified: true,
      image: '🌟',
    },
    {
      id: '3',
      name: 'Oxford Academy',
      type: 'Private School',
      city: 'Samarkand',
      district: 'Central',
      rating: 4.7,
      students: 320,
      verified: true,
      image: '🎓',
    },
  ]

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) {
      navigate(`/schools?query=${encodeURIComponent(q)}`)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <Badge variant="secondary" className="mb-4">
              <Shield className="mr-1 h-3 w-3" />
              Trusted by 500+ Schools
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Find the Perfect School for Your Child
            </h1>
            <p className="text-xl text-muted-foreground">
              Connect with top kindergartens and schools. Compare programs, read reviews, and apply online.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mt-8">
              <div className="flex gap-2 max-w-2xl mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search schools by name, location, or type..."
                    className="pl-10 h-12 text-base"
                  />
                </div>
                <Button type="submit" size="lg" className="px-8">
                  Search
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <Button size="lg" variant="default" asChild>
                <Link to="/schools">
                  <School className="mr-2 h-5 w-5" />
                  Browse All Schools
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/login">
                  <Users className="mr-2 h-5 w-5" />
                  Login as Parent
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/register">
                  Register Your School
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-card border-y">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground mt-2">Registered Schools</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">10K+</div>
              <div className="text-sm text-muted-foreground mt-2">Happy Families</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">95%</div>
              <div className="text-sm text-muted-foreground mt-2">Satisfaction Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">24/7</div>
              <div className="text-sm text-muted-foreground mt-2">Support Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Schools */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Schools</h2>
            <p className="text-lg text-muted-foreground">
              Top-rated educational institutions trusted by parents
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredSchools.map((school, index) => (
              <motion.div
                key={school.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
              >
              <Card
                className="hover:shadow-xl transition-shadow duration-300 cursor-pointer group h-full"
                onClick={() => navigate(`/schools/${school.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="text-5xl mb-4">{school.image}</div>
                    {school.verified && (
                      <Badge variant="default" className="bg-green-500">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors">
                    {school.name}
                  </CardTitle>
                  <CardDescription>{school.type}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {school.district}, {school.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold">{school.rating}</span>
                    <span className="text-muted-foreground">• {school.students} students</span>
                  </div>
                  <Button className="w-full mt-4" variant="outline">
                    View Details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button size="lg" variant="outline" asChild>
              <Link to="/schools">
                View All Schools
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-4 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Find by Category</h2>
            <p className="text-lg text-muted-foreground">
              Explore schools by type and curriculum
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: 'Kindergartens', icon: '🧸', count: 120 },
              { name: 'Primary Schools', icon: '📚', count: 180 },
              { name: 'International', icon: '🌍', count: 85 },
              { name: 'Montessori', icon: '🎨', count: 45 },
            ].map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              >
              <Card
                className="text-center hover:shadow-lg transition-shadow cursor-pointer hover:border-primary"
                onClick={() => navigate('/schools')}
              >
                <CardContent className="pt-6">
                  <div className="text-4xl mb-3">{category.icon}</div>
                  <h3 className="font-semibold mb-1">{category.name}</h3>
                  <p className="text-sm text-muted-foreground">{category.count} schools</p>
                </CardContent>
              </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0">
            <CardContent className="p-12 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                Ready to Find Your Child's Perfect School?
              </h2>
              <p className="text-xl opacity-90">
                Join thousands of parents who have found the right educational path for their children.
              </p>
              <div className="flex flex-wrap gap-4 justify-center pt-4">
                <Button size="lg" variant="secondary" asChild>
                  <Link to="/schools">
                    Get Started Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
                  <Link to="/apply">
                    Apply Online
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}


