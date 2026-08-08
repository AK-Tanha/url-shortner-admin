import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Users, Link2, MousePointerClick, UserCheck, ExternalLink } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Link } from "react-router-dom"
import {
  useDashboardStats,
  useRecentUrls,
} from "@/hooks/use-dashboard"
import { Badge } from "@/components/ui/badge"
import { getShortUrl } from "@/lib/short-url"

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats()
  const { data: recentUrls = [], isLoading: urlsLoading } = useRecentUrls()

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers,
      icon: Users,
    },
    {
      title: "Active Users",
      value: stats?.activeUsers,
      icon: UserCheck,
    },
    {
      title: "Total URLs",
      value: stats?.totalUrls,
      icon: Link2,
    },
    {
      title: "Total Clicks",
      value: stats?.totalClicks,
      icon: MousePointerClick,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your URL shortener statistics.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-7 w-16 mb-1" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))
          : statCards.map((stat) => (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {(stat.value ?? 0).toLocaleString()}
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>

      {/* Recent URLs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent URLs</CardTitle>
            <CardDescription>The latest short links created</CardDescription>
          </div>
          <Link to="/urls" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {urlsLoading ? (
            <Skeleton className="h-[200px] w-full" />
          ) : recentUrls.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No URLs created yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Short Code</TableHead>
                  <TableHead>Original URL</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Clicks</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentUrls.slice(0, 5).map((url) => (
                  <TableRow key={url._id}>
                    <TableCell>
                      <a
                        href={getShortUrl(url.shortCode)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-primary hover:underline"
                      >
                        {url.shortCode}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </TableCell>
                    <TableCell className="max-w-[280px] truncate text-muted-foreground">
                      {url.originalUrl}
                    </TableCell>
                    <TableCell>
                      {url.owner ? (
                        <span className="text-sm">
                          {url.owner.name}{" "}
                          <span className="text-muted-foreground">
                            ({url.owner.email})
                          </span>
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>{url.clicks}</TableCell>
                    <TableCell>
                      <Badge
                        variant={url.isActive ? "default" : "secondary"}
                      >
                        {url.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
