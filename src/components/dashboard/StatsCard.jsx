import Card from '../common/Card';

const StatsCard = ({ title, value, icon, colorClass = 'bg-blue-50 text-blue-600' }) => {
  return (
    <Card className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800 mt-1">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${colorClass}`}>
        {icon}
      </div>
    </Card>
  );
};

export default StatsCard;