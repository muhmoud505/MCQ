import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from '@expo/vector-icons/Ionicons';
import HomeStack from "./HomeStack";
import SearchScreen from '../screens/SearchScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import SettingsScreen from '../screens/SettingsScreen';


const Tab=createBottomTabNavigator();
export default function AppNavigator(){
    return(
        <Tab.Navigator
        screenOptions={({route})=>({
            tabBarIcon:({focused,color,size})=>{
                let iconName;
                if(route.name==="Home")iconName=focused?'home':'home-outline';
                else if(route.name==="Settings")iconName=focused?'settings':'settings-outline';
                else if(route.name==="Stats")iconName=focused?'stats-chart':'stats-chart-outline';
                else if(route.name==="Search")iconName=focused?'search':'search-outline';
                return <Ionicons name={iconName} size={size} color={color}/>
            },
            tabBarStyle:{backgroundColor:'#3C494C'},
            headerShown:null
        })}
        
        >
            <Tab.Screen name="Home" component={HomeStack}/>
            <Tab.Screen name="Stats" component={StatisticsScreen} options={{ headerShown: false }} />
            <Tab.Screen name="Search" component={SearchScreen} options={{ headerShown: false }} />
            <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
        </Tab.Navigator>
    )
}