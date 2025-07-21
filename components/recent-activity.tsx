import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { getRecentActivity } from "@/lib/database"

export async function RecentActivity() {
  const activities = await getRecentActivity()

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-center space-x-4">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-blue-100 text-blue-600">
              {activity.type === "create" ? "C" : activity.type === "update" ? "U" : "D"}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1 flex-1">
            <p className="text-sm font-medium leading-none">{activity.description}</p>
            <p className="text-sm text-muted-foreground">{activity.timestamp}</p>
          </div>
          <Badge variant="outline" className="text-xs">
            {activity.table}
          </Badge>
        </div>
      ))}
    </div>
  )
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/