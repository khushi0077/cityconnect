import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, User, CheckCircle, AlertTriangle, Pause } from 'lucide-react';

interface Issue {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  location: string;
  createdAt: Date;
  assignedTo?: string;
  estimatedCompletion?: Date;
  resolvedAt?: Date;
}

interface IssueCardProps {
  issue: Issue;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  const getStatusIcon = () => {
    switch (issue.status) {
      case 'resolved':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in-progress':
        return <Clock className="w-5 h-5 text-blue-500" />;
      default:
        return <Pause className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = () => {
    switch (issue.status) {
      case 'resolved':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'in-progress':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const getPriorityColor = () => {
    switch (issue.priority) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-green-100 text-green-700';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -2 }}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {getStatusIcon()}
          <h4 className="font-semibold text-gray-800">{issue.title}</h4>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor()}`}>
            {issue.priority}
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor()}`}>
            {issue.status.replace('-', ' ')}
          </span>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{issue.description}</p>

      <div className="space-y-2 text-sm text-gray-500">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4" />
          <span>{issue.location}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Created {formatDate(issue.createdAt)}</span>
          </div>
          
          {issue.assignedTo && (
            <div className="flex items-center space-x-1">
              <User className="w-4 h-4" />
              <span className="text-blue-600 font-medium">{issue.assignedTo}</span>
            </div>
          )}
        </div>

        {issue.estimatedCompletion && issue.status === 'in-progress' && (
          <div className="flex items-center space-x-2 text-blue-600">
            <AlertTriangle className="w-4 h-4" />
            <span>Est. completion: {formatDate(issue.estimatedCompletion)}</span>
          </div>
        )}

        {issue.resolvedAt && issue.status === 'resolved' && (
          <div className="flex items-center space-x-2 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span>Resolved: {formatDate(issue.resolvedAt)}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default IssueCard;