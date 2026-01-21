import torch
import torch.nn as nn
import torch.nn.functional as F


class TimeSeriesLSTM(nn.Module):
    """
    LSTM model for time-series regression (e.g., RUL prediction).
    Designed for industrial sensor data: (batch, seq_length, num_channels)
    """
    def __init__(self, input_dim=14, hidden_dim=64, num_layers=2, dropout=0.2):
        super(TimeSeriesLSTM, self).__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        
        # LSTM layers
        self.lstm = nn.LSTM(
            input_dim, 
            hidden_dim, 
            num_layers, 
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0
        )
        
        # Fully connected layers for regression
        self.fc1 = nn.Linear(hidden_dim, 32)
        self.fc2 = nn.Linear(32, 1)
        self.dropout = nn.Dropout(dropout)
        
    def forward(self, x):
        # x shape: (batch, seq_length, num_channels)
        
        # LSTM forward pass
        lstm_out, (h_n, c_n) = self.lstm(x)
        
        # Use the last hidden state
        last_hidden = h_n[-1]  # Shape: (batch, hidden_dim)
        
        # Fully connected layers
        out = F.relu(self.fc1(last_hidden))
        out = self.dropout(out)
        out = self.fc2(out)  # Shape: (batch, 1)
        
        return out.squeeze(-1)  # Shape: (batch,)


class SimpleCNN(nn.Module):
    """
    A simple Convolutional Neural Network architecture.
    """
    def __init__(self, num_input_channels=3, num_classes=10):
        super(SimpleCNN, self).__init__()
        self.conv1 = nn.Conv2d(num_input_channels, 32, kernel_size=3, padding=1)
        self.conv2 = nn.Conv2d(32, 64, kernel_size=3, padding=1)
        self.conv3 = nn.Conv2d(64, 64, kernel_size=3, padding=1)
        self.pool = nn.MaxPool2d(2, 2)
        
        # MNIST: 1x28x28 -> 32x28x28 -> pool -> 32x14x14 -> 64x14x14 -> pool -> 64x7x7 -> 64x7x7 -> flatten -> 64*7*7
        # CIFAR: 3x32x32 -> ... -> 64*8*8
        
        self.num_input_channels = num_input_channels
        self.flatten_dim = 64 * 8 * 8 if num_input_channels == 3 else 64 * 7 * 7
        
        self.fc1 = nn.Linear(self.flatten_dim, 64)
        self.fc2 = nn.Linear(64, num_classes)

    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = F.relu(self.conv3(x))
        x = torch.flatten(x, 1) # flatten all dimensions except batch
        x = F.relu(self.fc1(x))
        x = self.fc2(x)
        return x

def get_model(dataset='cifar10'):
    if dataset == 'cifar10':
        return SimpleCNN(num_input_channels=3, num_classes=10)
    elif dataset == 'mnist':
        return SimpleCNN(num_input_channels=1, num_classes=10)
    elif dataset == 'synthetic':
        # Simple MLP for synthetic 20-dim input
        return nn.Sequential(
            nn.Linear(20, 64),
            nn.ReLU(),
            nn.Linear(64, 10)
        )
    elif dataset in ['industrial', 'pumps_motors']:
        # LSTM for industrial time-series data (14 sensor channels)
        return TimeSeriesLSTM(input_dim=14, hidden_dim=64, num_layers=2, dropout=0.2)
    else:
        raise ValueError(f"Dataset {dataset} not supported yet.")
